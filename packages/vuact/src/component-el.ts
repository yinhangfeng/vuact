export function syncComponentVNodeEl<T extends Record<string, any>>(
  vnode: T
): T {
  let fallbackEl: Node | null = vnode.el ?? null;
  // Vue's normalizeVNode/cloneIfMounted clones mounted vnodes and snapshots
  // `.el` as a plain property, losing the dynamic subTree delegation. Marking
  // memo makes Vue reuse the vnode as-is (same behavior as memoized slots).
  (vnode as any).memo = true;
  Object.defineProperty(vnode, 'el', {
    configurable: true,
    enumerable: true,
    get() {
      const subTree = vnode.component?.subTree;
      if (subTree) {
        return subTree.el ?? fallbackEl;
      }
      return fallbackEl;
    },
    set(value: Node | null) {
      fallbackEl = value;
    },
  });
  return vnode;
}
