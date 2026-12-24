const isElementNode = (value: any): value is Element =>
  !!value && typeof value === 'object' && value.nodeType === 1;

/**
 * 每个 Vue 实例根 DOM 的缓存。key 是组件实例，`subTree` 引用用于失效判定：
 * Vue 每次重渲染都会替换 `instance.subTree`，因此引用不等即视为过期。
 * WeakMap 以实例为键，实例被回收时缓存自动释放。
 */
const instanceRootCache = new WeakMap<
  object,
  {
    subTree: any;
    result: Element | null;
    /**
     * `result` 已确认是「整棵子树都游离在文档外」（例如渲染到未挂载的容器）
     * 时置位，避免每次调用都为同一个游离结果重算。
     */
    detachedChecked?: boolean;
  }
>();

const isLiveNode = (node: Element | null | undefined): boolean =>
  !!node && (node as Element & { isConnected?: boolean }).isConnected !== false;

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
    const subTree = instance.subTree;
    const cached = instanceRootCache.get(instance);
    let found: Element | null;
    if (cached && cached.subTree === subTree) {
      found = cached.result;
      // `subTree` 引用不变不等于结果不变：祖先未重渲染、但后代组件因自身状态
      // 换了根节点时，后代 `component.subTree` 会被原地替换，而外层 subTree
      // 对象不动。此时缓存里的元素已经游离，重算一次即可拿到新根。
      if (!isLiveNode(found) && !cached.detachedChecked) {
        const recomputed = findDomInVNode(subTree);
        if (recomputed === found) {
          cached.detachedChecked = true;
        } else {
          found = recomputed;
          instanceRootCache.set(instance, { subTree, result: recomputed });
        }
      }
    } else {
      found = findDomInVNode(subTree);
      instanceRootCache.set(instance, { subTree, result: found });
    }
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
 * 值是否是「Vue 组件实例形态」——即需要被归一化成根 DOM 的值。
 *
 * `setRef` 的对象 ref 分支会收到 React 侧写入的任意值（DOM 节点、class 组件
 * 实例、`useImperativeHandle` 的 handle、fragment instance …），这些都不能被
 * 当成 `$el` 结构解包：一个恰好带 `$el` 字段的用户对象会被错误地拆成内部元素。
 * 因此这里只认带 Vue 内部实例（`$.subTree`）的值。
 */
export function isVueComponentInstanceValue(value: any): boolean {
  if (!value || typeof value !== 'object' || isElementNode(value)) {
    return false;
  }
  const instance = value.$;
  return (
    !!instance && typeof instance === 'object' && instance.subTree !== undefined
  );
}

/**
 * React 风格的 ref 对象，同时满足 Vue 的 isRef 判定。
 * 在 Vue JSX 中通过 spread 传入 `ref` 属性时，Vue 会写入 `.value`；
 * 这里将其映射回 `.current`，并把 Vue 组件实例还原成其根 DOM 节点。
 *
 * 形状：`current` 是对象自身的可枚举数据属性（与 React `{ current }` 完全一致，
 * `Object.keys(ref)` 只有 `['current']`），`value` / `__v_isRef` 挂在共享原型上，
 * 因此既不污染自身键、也不用逐实例 `defineProperty`（实测 5ns/个 vs 738ns/个）。
 *
 * 归一化职责：`.value` 写入（Vue 侧写入路径）在 setter 内 unwrap；`.current`
 * 是纯数据属性，unwrapped 由写入方保证（`setRef` 统一 unwrap 一次）。
 *
 * 与原访问器实现的行为差异（有意保留，仓库内无相关用法）：
 * - `Object.freeze(ref)` 之后写 `.value` 会抛 TypeError（`current` 变成只读数据
 *   属性），原实现的 `.current` 是访问器、写闭包变量，freeze 后仍可写。
 * - `{...ref}` 只展开出 `current`（`value` 在原型上），`structuredClone(ref)`
 *   得到 `{current}`，`ref.value` 的读写走原型访问器。
 */
const vueCompatRefProto = {
  // `current` 由各实例以 own 数据属性提供，原型上的访问器只是转发
  get value(): any {
    return (this as any).current;
  },
  set value(value: any) {
    (this as any).current = unwrapVueElement(value);
  },
  __v_isRef: true as const,
};

export function createVueCompatRef<T>(initialValue: T | null): {
  current: T | null;
  value: T | null;
  __v_isRef: true;
} {
  const ref = Object.create(vueCompatRefProto) as {
    current: T | null;
    value: T | null;
    __v_isRef: true;
  };
  ref.current = initialValue;
  return ref;
}
