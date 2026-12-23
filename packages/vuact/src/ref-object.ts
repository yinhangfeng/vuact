const isElementNode = (value: any): value is Element =>
  !!value && typeof value === 'object' && value.nodeType === 1;

const findDomInVNode = (vnode: any): Element | null => {
  if (!vnode || typeof vnode !== 'object') {
    return null;
  }
  if (vnode.component) {
    const found = findDomInVNode(vnode.component.subTree);
    if (found) {
      return found;
    }
  }
  const el = vnode.el;
  if (Array.isArray(el)) {
    const found = el.find(isElementNode);
    if (found) {
      return found;
    }
  } else if (isElementNode(el)) {
    return el;
  }
  if (Array.isArray(vnode.children)) {
    for (const child of vnode.children) {
      const found = findDomInVNode(child);
      if (found) {
        return found;
      }
    }
  }
  return null;
};

/**
 * 将 Vue 组件 ref 实例还原成其根 DOM 元素。
 * r2v 包装的组件常返回 anchorless fragment / 多根节点，`$el` 可能是注释锚点，
 * 因此进一步沿 Vue 实例的 subTree 查找第一个真实元素。
 */
export function unwrapVueElement(value: any): any {
  if (!value || typeof value !== 'object' || isElementNode(value)) {
    return value;
  }
  if (!('$el' in value) && !('$' in value)) {
    return value;
  }
  if (isElementNode(value.$el)) {
    return value.$el;
  }
  const instance = value.$;
  if (instance) {
    const found = findDomInVNode(instance.subTree);
    if (found) {
      return found;
    }
  }
  if (value.$el && value.$el.nodeType === 8) {
    return null;
  }
  return value.$el ?? null;
}

/**
 * React 风格的 ref 对象，同时满足 Vue 的 isRef 判定。
 * 在 Vue JSX 中通过 spread 传入 `ref` 属性时，Vue 会写入 `.value`；
 * 这里将其映射回 `.current`，并把 Vue 组件实例还原成其根 DOM 节点。
 */
export function createVueCompatRef<T>(initialValue: T | null): {
  current: T | null;
  value: T | null;
  __v_isRef: true;
} {
  let currentValue: any = initialValue;
  return {
    get current() {
      return currentValue;
    },
    set current(value) {
      currentValue = value;
    },
    get value() {
      return currentValue;
    },
    set value(value) {
      currentValue = unwrapVueElement(value);
    },
    __v_isRef: true,
  };
}
