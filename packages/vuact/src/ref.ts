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
    let currentValue: any;
    vRef = (v: any) => {
      if (Object.is(v, currentValue)) {
        return;
      }
      currentValue = v;
      if (renderContext?.currentUpdateRootInstance) {
        if (v == null) {
          renderContext.beforeCommitQueue.push(() => setRef(ref, null));
        } else {
          renderContext.commitQueue.push(() => setRef(ref, v));
        }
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
