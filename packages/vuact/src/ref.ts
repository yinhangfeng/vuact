import type { VuactRef } from './types';
import type { RenderContext } from './render-context';
import { isVueComponentInstanceValue, unwrapVueElement } from './ref-object';

export function setRef<T>(ref: VuactRef<T>, value: T) {
  if (typeof ref == 'function') {
    // 回调 ref 直接透传原始值，由调用方读取；与 React 行为一致
    if (value === null) {
      if (ref._$cleanup) {
        ref._$cleanup();
      } else {
        ref(null);
      }
    } else {
      const maybeCleanup = ref(value);
      if (typeof maybeCleanup === 'function') {
        ref._$cleanup = maybeCleanup;
      } else if (ref._$cleanup) {
        ref._$cleanup = undefined;
      }
    }
  } else {
    // 对象 ref 的挂载路径做归一化：Vue 组件实例/anchorless fragment 实例还原成
    // 其根 DOM 节点，避免 ref.current 拿到注释锚点或实例壳。
    // 这是对象 ref 唯一的 unwrap 点（`.current` 是纯数据属性），避免重复归一化。
    // 只有「Vue 组件实例形态」的值才解包：React class 实例 / imperative handle /
    // fragment instance / DOM 节点原样写入，避免误伤恰好带 `$el` 字段的用户对象。
    ref.current = (
      isVueComponentInstanceValue(value) ? unwrapVueElement(value) : value
    ) as T;
  }
}

// export function applyRef<T>(ref: VuactRef<T>, value: T) {
//   if (ref._$pending_set_null) {
//     setRef(ref, null);
//     ref._$pending_set_null = false;
//     if (value != null) {
//       setRef(ref, value);
//     }
//   } else if (value != null) {
//     setRef(ref, value);
//   }
// }

export function reactRefToVueRef(
  ref: VuactRef<any>,
  renderContext?: RenderContext
) {
  let vRef = ref._$v_ref;
  if (!vRef) {
    // 同一个 callback ref 可以被多个元素同时使用（React 允许，且每个元素都会拿到
    // 自己的值）。所以去重必须按「已附着的值」而不是「最后一个值」：只跳过同一个
    // 节点重复附着的那次，不会因为中途挂到别的节点上就把先前的记录顶掉，否则父级
    // 每次重渲染（Vue 会 clone 已挂载的 vnode 并重放 setRef）都会把 callback 重放一遍。
    //
    // cleanup 同样要按节点记账：React 19 里 callback 返回的函数只是**这个节点**的
    // cleanup（没返回才退回 ref(null)）。如果只留一个槽位，先附着的节点的 cleanup
    // 会被后附着的顶掉，那个节点永远清不掉；而「一个节点卸载就把整张表清空」还会
    // 让剩下节点的卸载被当成空操作（两者在共享 ref 场景都能观察到）。
    const attached: any[] = [];
    const cleanups = new Map<any, () => void>();
    // 对象 ref（{current}）没有 cleanup 这回事，附着/卸载都交回 setRef
    const isCallbackRef = typeof ref == 'function';

    // Vue 的 ref 回调在卸载时只给 null、不告诉我们是哪个节点，所以按「后附着先卸载」
    // 的顺序摊还：常见形态（后来插入的兄弟先移除、整棵树按顺序卸载）与 React 一致，
    // 至少不会丢 cleanup，也不会把剩余节点的卸载吞掉。
    //
    // 已知限制：同一个**返回 cleanup** 的 callback ref 被 ≥2 个兄弟共享、且先附着的
    // 那个先卸载时，cleanup 会错位落到还挂着的兄弟上（React 逐 fiber 记账不会错）。
    // Vue 的 ref 回调拿不到卸载的 vnode，这里只能按顺序摊还，做不到逐节点精确；
    // 真要这种共享，别让 ref 返回 cleanup（退回 ref(null)），或者各节点用自己的 ref。
    // 用例见 `__tests__/ref-attach-parity.test.tsx` 里的 it.fails。
    const detach = (cleanup?: () => void) => {
      if (!isCallbackRef) {
        setRef(ref, null);
        return;
      }
      if (cleanup) {
        cleanup();
      } else {
        setRef(ref, null);
      }
    };

    const attach = (value: any) => {
      if (!isCallbackRef) {
        setRef(ref, value);
        return;
      }
      const maybeCleanup = ref(value);
      if (typeof maybeCleanup === 'function') {
        cleanups.set(value, maybeCleanup);
      } else {
        cleanups.delete(value);
      }
    };

    vRef = (v: any) => {
      if (v == null) {
        if (attached.length === 0) {
          return;
        }
        const value = attached.pop();
        // 记账立刻摘掉，别把节点和 cleanup 留在（可能是长期存活的）ref 上：
        // commit 队列在渲染抛错时会被整队丢弃（react-to-vue.ts 的 finally），
        // 那个 job 不跑，晚删就等于把 DOM 节点和它的 cleanup 闭包一直挂着。
        const cleanup = cleanups.get(value);
        cleanups.delete(value);
        const job = () => detach(cleanup);
        if (renderContext?.currentUpdateRootInstance) {
          renderContext.beforeCommitQueue.push(job);
        } else {
          job();
        }
        return;
      }
      if (attached.includes(v)) {
        return;
      }
      attached.push(v);
      if (renderContext?.currentUpdateRootInstance) {
        renderContext.commitQueue.push(() => attach(v));
      } else {
        attach(v);
      }
    };
    // 将函数伪装成 vue ref 使得 vue setRef 会回调 oldRef null
    vRef.__v_isRef = true;
    Object.defineProperty(vRef, 'value', {
      set: vRef,
    });
    ref._$v_ref = vRef;
  }
  return vRef;
}
