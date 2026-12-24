import {
  Comment,
  Fragment as VueFragment,
  Text,
  cloneVNode,
  createVNode,
  isVNode,
  type VNode,
} from 'vue';

type RendererInternals = any;

function isCommentNode(node: any): node is Comment {
  return !!node && node.nodeType === 8;
}

function isAnchorlessFragmentType(type: any): boolean {
  return !!type && type.__vuactAnchorlessFragment === true;
}

export function isAnchorlessFragmentVNode(vnode: any): boolean {
  return !!vnode && isAnchorlessFragmentType(vnode.type);
}

function syncSuspenseBranch(vnode: any) {
  const suspense = vnode.suspense;
  if (suspense?.activeBranch) {
    suspense.activeBranch.children = vnode.children || [];
  }
}

export function getFirstDomNode(vnode: any): Node | null {
  if (!vnode || typeof vnode !== 'object') {
    return null;
  }
  if (vnode.shapeFlag & 6) {
    const subTree = vnode.component?.subTree;
    if (subTree) {
      const first = getFirstDomNode(subTree);
      if (first) {
        return first;
      }
    }
    return vnode.el && vnode.el.nodeType ? vnode.el : null;
  }
  if (isAnchorlessFragmentType(vnode.type)) {
    if (vnode.__startMarker) {
      return vnode.__startMarker;
    }
    if (vnode.__placeholder) {
      return vnode.__placeholder;
    }
    for (const child of vnode.children || []) {
      const first = getFirstDomNode(child);
      if (first) {
        return first;
      }
    }
    return vnode.__fallbackEl && vnode.__fallbackEl.nodeType
      ? vnode.__fallbackEl
      : null;
  }
  if (vnode.type === VueFragment) {
    if (vnode.el && vnode.el.nodeType && vnode.el.nodeType !== 3) {
      // Vue fragments are anchored by empty text nodes; prefer real children.
    }
    for (const child of vnode.children || []) {
      const first = getFirstDomNode(child);
      if (first) {
        return first;
      }
    }
    return vnode.el && vnode.el.nodeType ? vnode.el : null;
  }
  return vnode.el && vnode.el.nodeType ? vnode.el : null;
}

export function getLastDomNode(vnode: any): Node | null {
  if (!vnode || typeof vnode !== 'object') {
    return null;
  }
  if (vnode.shapeFlag & 6) {
    const subTree = vnode.component?.subTree;
    if (subTree) {
      const last = getLastDomNode(subTree);
      if (last) {
        return last;
      }
    }
    return vnode.el && vnode.el.nodeType ? vnode.el : null;
  }
  if (isAnchorlessFragmentType(vnode.type)) {
    if (vnode.__closingMarker) {
      return vnode.__closingMarker;
    }
    const children = vnode.children || [];
    for (let i = children.length - 1; i >= 0; i--) {
      const last = getLastDomNode(children[i]);
      if (last) {
        return last;
      }
    }
    if (vnode.__fallbackAnchor && vnode.__fallbackAnchor.nodeType) {
      return vnode.__fallbackAnchor;
    }
    return vnode.__fallbackEl && vnode.__fallbackEl.nodeType
      ? vnode.__fallbackEl
      : null;
  }
  if (vnode.type === VueFragment) {
    if (vnode.anchor && vnode.anchor.nodeType) {
      return vnode.anchor;
    }
    const children = vnode.children || [];
    for (let i = children.length - 1; i >= 0; i--) {
      const last = getLastDomNode(children[i]);
      if (last) {
        return last;
      }
    }
    return vnode.el && vnode.el.nodeType ? vnode.el : null;
  }
  return vnode.el && vnode.el.nodeType ? vnode.el : null;
}

export function getNextAfterVNode(
  vnode: any,
  nextSibling: (node: Node) => Node | null
): Node | null {
  if (!vnode || typeof vnode !== 'object') {
    return null;
  }
  if (vnode.shapeFlag & 6) {
    const subTree = vnode.component?.subTree;
    if (subTree) {
      return getNextAfterVNode(subTree, nextSibling);
    }
    return vnode.el ? nextSibling(vnode.el) : null;
  }
  if (isAnchorlessFragmentType(vnode.type)) {
    if (vnode.__closingMarker) {
      return nextSibling(vnode.__closingMarker);
    }
    const last = getLastDomNode(vnode);
    return last ? nextSibling(last) : null;
  }
  if (vnode.type === VueFragment) {
    if (vnode.anchor && vnode.anchor.nodeType) {
      return nextSibling(vnode.anchor);
    }
    const last = getLastDomNode(vnode);
    return last ? nextSibling(last) : null;
  }
  const last = getLastDomNode(vnode);
  return last ? nextSibling(last) : null;
}

function getFragmentEndAnchor(
  vnode: any,
  internals: RendererInternals,
  fallbackAnchor: Node | null
): Node | null {
  if (vnode.__closingMarker) {
    return vnode.__closingMarker;
  }
  const children = vnode.children || [];
  for (let i = children.length - 1; i >= 0; i--) {
    const last = getLastDomNode(children[i]);
    if (last) {
      return internals.o.nextSibling(last);
    }
  }
  return fallbackAnchor;
}

function updateFragmentBoundaries(
  vnode: any,
  internals: RendererInternals,
  fallbackAnchor: Node | null = null
) {
  const children = vnode.children || [];
  let first: Node | null = null;
  let last: Node | null = null;
  for (const child of children) {
    first = getFirstDomNode(child);
    if (first) {
      break;
    }
  }
  for (let i = children.length - 1; i >= 0; i--) {
    last = getLastDomNode(children[i]);
    if (last) {
      break;
    }
  }
  if (vnode.__placeholder) {
    vnode.el = vnode.__placeholder;
    vnode.anchor = vnode.__placeholder;
    syncSuspenseBranch(vnode);
    return;
  }
  vnode.el = vnode.__startMarker || first || fallbackAnchor || vnode.el || null;
  vnode.anchor =
    vnode.__closingMarker || last || fallbackAnchor || vnode.anchor || null;
  syncSuspenseBranch(vnode);
}

function createFragmentSuspense(vnode: any) {
  const activeBranch: any = {
    type: VueFragment,
    shapeFlag: 16,
    children: vnode.children || [],
  };
  const suspense: any = {
    isHydrating: false,
    pendingBranch: null,
    activeBranch,
    resolve() {},
    fallback() {},
    move(container: any, anchor: any, moveType: any) {
      const internals = vnode.__vi;
      if (!internals) {
        return;
      }
      for (const child of vnode.children || []) {
        internals.m(
          child,
          container,
          anchor,
          moveType,
          vnode.__parentComponent,
          vnode.__parentSuspense
        );
      }
    },
    unmount(parentSuspense: any, doRemove: boolean) {
      const internals = vnode.__vi;
      if (!internals) {
        return;
      }
      for (const child of vnode.children || []) {
        internals.um(child, vnode.__parentComponent, parentSuspense, doRemove);
      }
      if (doRemove) {
        const remove = internals.o.remove;
        if (vnode.__startMarker) {
          remove(vnode.__startMarker);
        }
        if (
          vnode.__closingMarker &&
          vnode.__closingMarker !== vnode.__startMarker
        ) {
          remove(vnode.__closingMarker);
        }
        if (vnode.__placeholder) {
          remove(vnode.__placeholder);
        }
      }
    },
    next() {
      const internals = vnode.__vi;
      if (!internals) {
        return null;
      }
      return getNextAfterVNode(vnode, internals.o.nextSibling);
    },
  };
  return suspense;
}

function normalizeFragmentChild(child: any): VNode {
  if (child == null || typeof child === 'boolean') {
    return createVNode(Comment);
  }
  if (isVNode(child)) {
    return (child.el === null && child.patchFlag !== -1) || (child as any).memo
      ? child
      : cloneVNode(child);
  }
  if (typeof child === 'symbol') {
    // 与 React 一致：Symbol 不是合法的渲染子节点，给出明确错误而非静默渲染
    throw new Error(
      'Objects are not valid as a Vuact/React child (found: symbol). ' +
        'If you meant to render a collection of children, wrap it in an Array.'
    );
  }
  if (typeof child === 'object' && child.nodeType == null) {
    // 普通对象（非 VNode、非 DOM 节点）不是合法的 Fragment 子节点，
    // 与 React 一致抛出明确错误，避免渲染成 "[object Object]"。
    const keys = Object.keys(child).slice(0, 5).join(', ');
    throw new Error(
      'Objects are not valid as a Vuact/React child (found: object with keys ' +
        keys +
        '). If you meant to render a collection of children, wrap it in an Array.'
    );
  }
  return createVNode(Text, null, String(child));
}

function normalizeFragmentChildren(children: any): any[] {
  const result: any[] = [];
  const visit = (child: any) => {
    if (Array.isArray(child)) {
      for (const item of child) {
        visit(item);
      }
      return;
    }
    if (child == null || typeof child === 'boolean' || child === '') {
      return;
    }
    if (
      isVNode(child) &&
      child.type === VueFragment &&
      (child as any).key == null
    ) {
      visit(child.children);
      return;
    }
    result.push(normalizeFragmentChild(child));
  };
  visit(children);
  return result;
}

export const ANCHORLESS_FRAGMENT_TYPE: any = {
  name: 'VuactAnchorlessFragment',
  __isSuspense: true,
  __vuactAnchorlessFragment: true,
  normalize(vnode: any) {
    vnode.children = normalizeFragmentChildren(vnode.children);
    vnode.shapeFlag = (vnode.shapeFlag | 16) & ~8;
    vnode.suspense = createFragmentSuspense(vnode);
    vnode.__fallbackEl = null;
    vnode.__fallbackAnchor = null;
    Object.defineProperty(vnode, 'el', {
      configurable: true,
      enumerable: true,
      get() {
        if (vnode.__placeholder) {
          return vnode.__placeholder;
        }
        if (vnode.__startMarker) {
          return vnode.__startMarker;
        }
        for (const child of vnode.children || []) {
          const first = getFirstDomNode(child);
          if (first) {
            return first;
          }
        }
        return vnode.__fallbackEl;
      },
      set(value: Node | null) {
        vnode.__fallbackEl = value;
      },
    });
    Object.defineProperty(vnode, 'anchor', {
      configurable: true,
      enumerable: true,
      get() {
        if (vnode.__placeholder) {
          return vnode.__placeholder;
        }
        if (vnode.__closingMarker) {
          return vnode.__closingMarker;
        }
        const children = vnode.children || [];
        for (let i = children.length - 1; i >= 0; i--) {
          const last = getLastDomNode(children[i]);
          if (last) {
            return last;
          }
        }
        return vnode.__fallbackAnchor ?? vnode.__fallbackEl;
      },
      set(value: Node | null) {
        vnode.__fallbackAnchor = value;
      },
    });
    syncSuspenseBranch(vnode);
  },
  process(
    n1: any,
    n2: any,
    container: any,
    anchor: any,
    parentComponent: any,
    parentSuspense: any,
    namespace: any,
    slotScopeIds: any,
    optimized: any,
    internals: RendererInternals
  ) {
    n2.__vi = internals;
    n2.__parentComponent = parentComponent;
    n2.__parentSuspense = parentSuspense;
    if (n1) {
      n2.__startMarker = n1.__startMarker || null;
      n2.__closingMarker = n1.__closingMarker || null;
    }
    const nextChildren = n2.children || [];
    const previousPlaceholder = n1?.__placeholder || null;
    n2.__placeholder = null;
    const createPlaceholder = () => {
      const createComment = internals.o.createComment;
      if (typeof createComment !== 'function') {
        return null;
      }
      const placeholder = createComment('');
      internals.o.insert(placeholder, container, anchor);
      return placeholder;
    };
    if (n1 == null) {
      if (nextChildren.length === 0) {
        n2.__placeholder = createPlaceholder();
      } else {
        internals.mc(
          nextChildren,
          container,
          anchor,
          parentComponent,
          parentSuspense,
          namespace,
          slotScopeIds,
          optimized
        );
      }
    } else if (previousPlaceholder) {
      if (nextChildren.length === 0) {
        n2.__placeholder = previousPlaceholder;
      } else {
        internals.pc(
          n1,
          n2,
          container,
          getFragmentEndAnchor(n1, internals, anchor),
          parentComponent,
          parentSuspense,
          namespace,
          slotScopeIds,
          optimized
        );
        internals.o.remove(previousPlaceholder);
      }
    } else if (nextChildren.length === 0) {
      const endAnchor = getFragmentEndAnchor(n1, internals, anchor);
      internals.pc(
        n1,
        n2,
        container,
        endAnchor,
        parentComponent,
        parentSuspense,
        namespace,
        slotScopeIds,
        optimized
      );
      n2.__placeholder = createPlaceholder();
    } else {
      const endAnchor = getFragmentEndAnchor(n1, internals, anchor);
      internals.pc(
        n1,
        n2,
        container,
        endAnchor,
        parentComponent,
        parentSuspense,
        namespace,
        slotScopeIds,
        optimized
      );
    }
    updateFragmentBoundaries(n2, internals, anchor);
  },
  hydrate(
    node: any,
    vnode: any,
    parentComponent: any,
    parentSuspense: any,
    containerType: any,
    slotScopeIds: any,
    optimized: any,
    internals: RendererInternals,
    hydrateNode: any
  ) {
    const os = internals.o;
    const nextSibling = os.nextSibling;
    const container = os.parentNode(node);
    vnode.__vi = internals;
    vnode.__parentComponent = parentComponent;
    vnode.__parentSuspense = parentSuspense;

    const hasStartMarker = isCommentNode(node) && node.data === '[';
    const startMarker = hasStartMarker ? node : null;
    let current: Node | null = hasStartMarker ? nextSibling(node) : node;
    let closingMarker: Node | null = null;
    let atClosing = false;

    vnode.__startMarker = startMarker;
    vnode.__closingMarker = null;

    let firstDom: Node | null = null;
    let lastDom: Node | null = null;
    const children = vnode.children || [];

    const skipEmptyComments = (start: Node | null): Node | null => {
      let cursor = start;
      while (cursor && isCommentNode(cursor) && cursor.data === '') {
        cursor = nextSibling(cursor);
      }
      return cursor;
    };

    for (let childIndex = 0; childIndex < children.length; childIndex++) {
      const child = children[childIndex];
      if (hasStartMarker) {
        current = skipEmptyComments(current);
        if (current && isCommentNode(current) && current.data === ']') {
          atClosing = true;
          if (!closingMarker) {
            closingMarker = current;
          }
        }
      }
      if (
        !atClosing &&
        current &&
        (current as any).nodeType === 3 &&
        child?.type === Text
      ) {
        const nextChild = children[childIndex + 1];
        const expectedText = String(child.children ?? '');
        if (
          nextChild?.type === Text &&
          (current as any).data.length > expectedText.length &&
          (current as any).data.startsWith(expectedText)
        ) {
          const splitText = os.createText(
            (current as any).data.slice(expectedText.length)
          );
          os.insert(splitText, container, nextSibling(current));
          (current as any).data = expectedText;
        }
      }
      if (atClosing || !current) {
        const anchorNode = closingMarker || current || null;
        internals.p(
          null,
          child,
          container,
          anchorNode,
          parentComponent,
          parentSuspense,
          containerType,
          slotScopeIds,
          optimized
        );
      } else {
        const returned = hydrateNode(
          current,
          child,
          parentComponent,
          parentSuspense,
          slotScopeIds,
          optimized
        );
        const after = getNextAfterVNode(child, nextSibling);
        current = after ?? returned;
      }
      const childFirst = getFirstDomNode(child);
      if (!firstDom && childFirst) {
        firstDom = childFirst;
      }
      const childLast = getLastDomNode(child);
      if (childLast) {
        lastDom = childLast;
      }
    }

    if (hasStartMarker) {
      if (!closingMarker) {
        current = skipEmptyComments(current);
        if (current && isCommentNode(current) && current.data === ']') {
          closingMarker = current;
        } else {
          const created = os.createComment?.(']');
          if (created) {
            os.insert(created, container, current);
            closingMarker = created;
          }
        }
      }
      vnode.__closingMarker = closingMarker;
      vnode.el = startMarker;
      vnode.anchor = closingMarker;
      syncSuspenseBranch(vnode);
      return closingMarker ? nextSibling(closingMarker) : current;
    }

    if (
      children.length === 0 &&
      !firstDom &&
      !lastDom &&
      node &&
      node.nodeType
    ) {
      const createComment = os.createComment;
      if (typeof createComment === 'function') {
        const placeholder = createComment('');
        os.insert(placeholder, container, node);
        vnode.__placeholder = placeholder;
        vnode.el = placeholder;
        vnode.anchor = placeholder;
        syncSuspenseBranch(vnode);
        return node;
      }
    }
    vnode.el = firstDom || (node && node.nodeType ? node : null);
    vnode.anchor = lastDom;
    syncSuspenseBranch(vnode);
    if (lastDom) {
      return nextSibling(lastDom);
    }
    return node;
  },
};

export function createAnchorlessFragment(children: any, key?: any): VNode {
  const props = key != null ? { key } : null;
  return createVNode(ANCHORLESS_FRAGMENT_TYPE, props, children);
}
