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
    const attached = new Set<any>();
    vRef = (v: any) => {
      if (v == null) {
        if (attached.size === 0) {
          return;
        }
        attached.clear();
        if (renderContext?.currentUpdateRootInstance) {
          renderContext.beforeCommitQueue.push(() => setRef(ref, null));
        } else {
          setRef(ref, null);
        }
        return;
      }
      if (attached.has(v)) {
        return;
      }
      attached.add(v);
      if (renderContext?.currentUpdateRootInstance) {
        renderContext.commitQueue.push(() => setRef(ref, v));
      } else {
        setRef(ref, v);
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
