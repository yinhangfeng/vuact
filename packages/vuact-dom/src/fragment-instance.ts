import { Fragment as VFragment, Teleport } from 'vue';
import {
  getFirstDomNode,
  getLastDomNode,
  isAnchorlessFragmentVNode,
  type CreateFragmentInstance,
  type VuactFragmentHost,
} from 'vuact';

type StoredEventListener = {
  type: string;
  listener: EventListener;
  optionsOrUseCapture?: EventListenerOptionsOrUseCapture;
  attachedListener: EventListener;
  cleanup: null | (() => void);
};

type EventListenerOptionsOrUseCapture =
  | boolean
  | AddEventListenerOptions
  | undefined;

type PendingIntersectionUnobserve = {
  fragmentInstance: DOMFragmentInstance;
  observer: IntersectionObserver;
  instance: Element;
};

function isIntersectionObserver(
  observer: IntersectionObserver | ResizeObserver
): observer is IntersectionObserver {
  return typeof (observer as any).rootMargin === 'string';
}

type PendingIntersectionUnobserveWithItem = PendingIntersectionUnobserve;

let pendingIntersectionUnobserves: PendingIntersectionUnobserveWithItem[] = [];

function schedulePendingIntersectionUnobserve(
  fragmentInstance: DOMFragmentInstance,
  observer: IntersectionObserver,
  instance: Element
) {
  const item: PendingIntersectionUnobserve = {
    fragmentInstance,
    observer,
    instance,
  };
  pendingIntersectionUnobserves.push(item);
  const schedule =
    typeof requestAnimationFrame === 'function'
      ? requestAnimationFrame
      : (cb: FrameRequestCallback) => setTimeout(() => cb(0), 0);
  schedule(() => {
    const index = pendingIntersectionUnobserves.indexOf(item);
    if (index === -1) {
      return;
    }
    pendingIntersectionUnobserves.splice(index, 1);
    observer.unobserve(instance);
  });
}

function cancelPendingIntersectionUnobserve(
  fragmentInstance: DOMFragmentInstance,
  observer: IntersectionObserver,
  instance: Element
) {
  pendingIntersectionUnobserves = pendingIntersectionUnobserves.filter(
    (pending) =>
      pending.fragmentInstance !== fragmentInstance ||
      pending.observer !== observer ||
      pending.instance !== instance
  );
}

function unobservePendingChildren(
  fragmentInstance: DOMFragmentInstance,
  observer: IntersectionObserver | ResizeObserver
) {
  const remaining: PendingIntersectionUnobserve[] = [];
  for (const pending of pendingIntersectionUnobserves) {
    if (
      pending.fragmentInstance === fragmentInstance &&
      pending.observer === observer
    ) {
      observer.unobserve(pending.instance);
    } else {
      remaining.push(pending);
    }
  }
  pendingIntersectionUnobserves = remaining;
}

export function getDocumentSingletonElement(vnode: any): Element | null {
  const tag = vnode?.type?.__vuactDocumentTag;
  if (tag !== 'html' && tag !== 'head' && tag !== 'body') {
    return null;
  }
  const doc = vnode.props?.__vuactDocumentContainer as Document | undefined;
  if (!doc) {
    return null;
  }
  if (tag === 'html') return doc.documentElement;
  if (tag === 'head') return doc.head || doc.documentElement;
  return doc.body || doc.documentElement;
}

function isActivityVNode(vnode: any): boolean {
  return !!(vnode?.type && (vnode.type as any).__vuactActivity);
}

function collectBoundaryNodes(
  vnode: any,
  result: Node[],
  hiddenByParent = false
) {
  if (!vnode || typeof vnode !== 'object') {
    return;
  }
  if (Array.isArray(vnode)) {
    for (const child of vnode) {
      collectBoundaryNodes(child, result, hiddenByParent);
    }
    return;
  }

  if (isActivityVNode(vnode)) {
    const mode = vnode.props?.mode ?? 'visible';
    const hidden = hiddenByParent || mode !== 'visible';
    if (hidden) {
      return;
    }
    if (vnode.component?.subTree) {
      collectBoundaryNodes(vnode.component.subTree, result, false);
    }
    return;
  }

  if (vnode.type === Teleport) {
    const children = vnode.children;
    if (Array.isArray(children)) {
      for (const child of children) {
        collectBoundaryNodes(child, result, hiddenByParent);
      }
    } else {
      collectBoundaryNodes(children, result, hiddenByParent);
    }
    return;
  }

  if (isAnchorlessFragmentVNode(vnode)) {
    const children = vnode.children;
    if (Array.isArray(children)) {
      for (const child of children) {
        collectBoundaryNodes(child, result, hiddenByParent);
      }
    } else if (children && typeof children === 'object') {
      collectBoundaryNodes(children, result, hiddenByParent);
    }
    return;
  }

  if (vnode.type === VFragment) {
    const children = vnode.children;
    if (Array.isArray(children)) {
      for (const child of children) {
        collectBoundaryNodes(child, result, hiddenByParent);
      }
    } else if (children && typeof children === 'object') {
      collectBoundaryNodes(children, result, hiddenByParent);
    }
    return;
  }

  if (typeof vnode.type === 'string') {
    if (vnode.el && vnode.el.nodeType === 1) {
      result.push(vnode.el);
    }
    return;
  }

  const documentSingleton = getDocumentSingletonElement(vnode);
  if (documentSingleton) {
    result.push(documentSingleton);
    return;
  }

  if (vnode.component?.subTree) {
    collectBoundaryNodes(vnode.component.subTree, result, hiddenByParent);
    return;
  }

  if (vnode.el && vnode.el.nodeType === 3) {
    result.push(vnode.el);
    return;
  }

  if (Array.isArray(vnode.children)) {
    for (const child of vnode.children) {
      collectBoundaryNodes(child, result, hiddenByParent);
    }
  }
}

function collectDeepElements(
  vnode: any,
  result: Element[],
  hiddenByParent = false
) {
  if (!vnode || typeof vnode !== 'object') {
    return;
  }
  if (Array.isArray(vnode)) {
    for (const child of vnode) {
      collectDeepElements(child, result, hiddenByParent);
    }
    return;
  }

  if (isActivityVNode(vnode)) {
    const mode = vnode.props?.mode ?? 'visible';
    const hidden = hiddenByParent || mode !== 'visible';
    if (hidden) {
      return;
    }
    if (vnode.component?.subTree) {
      collectDeepElements(vnode.component.subTree, result, false);
    }
    return;
  }

  if (vnode.type === Teleport) {
    const children = vnode.children;
    if (Array.isArray(children)) {
      for (const child of children) {
        collectDeepElements(child, result, hiddenByParent);
      }
    } else {
      collectDeepElements(children, result, hiddenByParent);
    }
    return;
  }

  if (isAnchorlessFragmentVNode(vnode)) {
    const children = vnode.children;
    if (Array.isArray(children)) {
      for (const child of children) {
        collectDeepElements(child, result, hiddenByParent);
      }
    } else if (children && typeof children === 'object') {
      collectDeepElements(children, result, hiddenByParent);
    }
    return;
  }

  if (vnode.type === VFragment) {
    const children = vnode.children;
    if (Array.isArray(children)) {
      for (const child of children) {
        collectDeepElements(child, result, hiddenByParent);
      }
    } else if (children && typeof children === 'object') {
      collectDeepElements(children, result, hiddenByParent);
    }
    return;
  }

  if (typeof vnode.type === 'string') {
    if (vnode.el && vnode.el.nodeType === 1) {
      result.push(vnode.el);
    }
    const children = vnode.children;
    if (Array.isArray(children)) {
      for (const child of children) {
        collectDeepElements(child, result, hiddenByParent);
      }
    }
    return;
  }

  const documentSingleton = getDocumentSingletonElement(vnode);
  if (documentSingleton) {
    result.push(documentSingleton);
    for (const descendant of Array.from(
      documentSingleton.querySelectorAll('*')
    )) {
      result.push(descendant);
    }
    return;
  }

  if (vnode.component?.subTree) {
    collectDeepElements(vnode.component.subTree, result, hiddenByParent);
    return;
  }

  if (vnode.el && vnode.el.nodeType === 1) {
    result.push(vnode.el);
  }

  if (Array.isArray(vnode.children)) {
    for (const child of vnode.children) {
      collectDeepElements(child, result, hiddenByParent);
    }
  }
}

function findFragmentBoundaryDomNode(
  vnode: any,
  fromEnd: boolean
): Node | null {
  if (!vnode || typeof vnode !== 'object') {
    return null;
  }
  if (Array.isArray(vnode)) {
    if (fromEnd) {
      for (let i = vnode.length - 1; i >= 0; i--) {
        const node = findFragmentBoundaryDomNode(vnode[i], fromEnd);
        if (node) {
          return node;
        }
      }
    } else {
      for (const child of vnode) {
        const node = findFragmentBoundaryDomNode(child, fromEnd);
        if (node) {
          return node;
        }
      }
    }
    return null;
  }
  if (vnode.type === Teleport) {
    return null;
  }
  if (vnode.component?.subTree) {
    const node = findFragmentBoundaryDomNode(vnode.component.subTree, fromEnd);
    if (node) {
      return node;
    }
  }
  if (
    isAnchorlessFragmentVNode(vnode) ||
    vnode.type === VFragment ||
    Array.isArray(vnode.children)
  ) {
    const children = vnode.children;
    if (children && typeof children === 'object') {
      const node = findFragmentBoundaryDomNode(children, fromEnd);
      if (node) {
        return node;
      }
    }
  }
  if (vnode.el && vnode.el.nodeType) {
    return vnode.el;
  }
  return null;
}

function findFragmentAnchors(vnode: any): { start: Node; end: Node } | null {
  if (!vnode || typeof vnode !== 'object') {
    return null;
  }
  if (Array.isArray(vnode)) {
    for (const child of vnode) {
      const anchors = findFragmentAnchors(child);
      if (anchors) {
        return anchors;
      }
    }
    return null;
  }
  if (isAnchorlessFragmentVNode(vnode)) {
    if (vnode.__placeholder && vnode.__placeholder.nodeType) {
      return { start: vnode.__placeholder, end: vnode.__placeholder };
    }
    const start =
      vnode.__startMarker ||
      findFragmentBoundaryDomNode(vnode, false) ||
      getFirstDomNode(vnode);
    const end =
      vnode.__closingMarker ||
      findFragmentBoundaryDomNode(vnode, true) ||
      getLastDomNode(vnode) ||
      vnode.__startMarker;
    if (start?.nodeType && end?.nodeType) {
      return { start, end };
    }
    return null;
  }
  if (vnode.type === VFragment && vnode.el && vnode.anchor) {
    if (vnode.el.nodeType && vnode.anchor.nodeType) {
      return { start: vnode.el, end: vnode.anchor };
    }
  }
  if (vnode.component?.subTree) {
    return findFragmentAnchors(vnode.component.subTree);
  }
  return null;
}

function findAnchorParentNode(vnode: any): Node | null {
  if (!vnode || typeof vnode !== 'object') {
    return null;
  }
  if (Array.isArray(vnode)) {
    for (const item of vnode) {
      const parent = findAnchorParentNode(item);
      if (parent) {
        return parent;
      }
    }
    return null;
  }
  if (vnode.el && vnode.el.parentNode) {
    return vnode.el.parentNode;
  }
  if (vnode.component?.subTree) {
    const parent = findAnchorParentNode(vnode.component.subTree);
    if (parent) {
      return parent;
    }
  }
  if (Array.isArray(vnode.children)) {
    for (const child of vnode.children) {
      const parent = findAnchorParentNode(child);
      if (parent) {
        return parent;
      }
    }
  }
  return null;
}

function isVueAnchorNode(node: Node): boolean {
  return (
    node.nodeType === 8 || (node.nodeType === 3 && node.textContent === '')
  );
}

function nextMeaningfulSibling(node: Node | null): Node | null {
  if (!node) {
    return null;
  }
  let current = node.nextSibling;
  while (current && isVueAnchorNode(current)) {
    current = current.nextSibling;
  }
  return current;
}

function previousMeaningfulSibling(node: Node | null): Node | null {
  if (!node) {
    return null;
  }
  let current = node.previousSibling;
  while (current && isVueAnchorNode(current)) {
    current = current.previousSibling;
  }
  return current;
}

function isOnceOption(opts: EventListenerOptionsOrUseCapture) {
  return (
    opts != null &&
    typeof opts !== 'boolean' &&
    (opts as AddEventListenerOptions).once === true
  );
}

function getAttachOptions(
  opts: EventListenerOptionsOrUseCapture
): boolean | AddEventListenerOptions | undefined {
  if (
    opts == null ||
    typeof opts === 'boolean' ||
    ((opts as AddEventListenerOptions).once !== true &&
      !((opts as AddEventListenerOptions).signal instanceof AbortSignal))
  ) {
    return opts as any;
  }
  return {
    capture: (opts as AddEventListenerOptions).capture,
    passive: (opts as AddEventListenerOptions).passive,
  };
}

function getCaptureFlag(options: EventListenerOptionsOrUseCapture): boolean {
  if (typeof options === 'boolean') return options;
  if (options == null) return false;
  return !!(options as EventListenerOptions).capture;
}

function listenerOptionsEqual(
  a: EventListenerOptionsOrUseCapture,
  b: EventListenerOptionsOrUseCapture
): boolean {
  // DOM spec: listener identity is (type, callback, capture). passive/once/
  // signal do not participate in add/remove matching.
  return getCaptureFlag(a) === getCaptureFlag(b);
}

function setFocusIfFocusable(
  element: Element,
  focusOptions?: FocusOptions
): boolean {
  const node = element as HTMLElement;
  if (node.ownerDocument.activeElement === node) {
    return true;
  }
  let didFocus = false;
  const handleFocus = () => {
    didFocus = true;
  };
  try {
    node.ownerDocument.addEventListener('focus', handleFocus, true);
    (node.focus || HTMLElement.prototype.focus).call(node, focusOptions);
  } finally {
    node.ownerDocument.removeEventListener('focus', handleFocus, true);
  }
  return didFocus;
}

function scrollTextNodeIntoView(textNode: Text, resolvedAlignToTop: boolean) {
  const range = textNode.ownerDocument.createRange();
  range.selectNodeContents(textNode);
  const rect = range.getBoundingClientRect();
  const scrollY = resolvedAlignToTop
    ? window.scrollY + rect.top
    : window.scrollY + rect.bottom - window.innerHeight;
  window.scrollTo(window.scrollX + rect.left, scrollY);
}

function cloneEventForBubbling(event: Event): Event {
  const EventCtor = event.constructor as any;
  if (typeof EventCtor === 'function' && EventCtor !== Event) {
    try {
      return new EventCtor(event.type, event as any);
    } catch {
      // Fall back to a plain Event below.
    }
  }
  return new Event(event.type, {
    bubbles: event.bubbles,
    cancelable: event.cancelable,
  });
}

class DOMFragmentInstance {
  _fragmentFiber: any;
  _eventListeners: StoredEventListener[] | null = null;
  _observers: Set<IntersectionObserver | ResizeObserver> | null = null;
  _host: VuactFragmentHost;
  _nodes: Node[] = [];
  _depth = 0;
  _unmounted = false;

  constructor(host: VuactFragmentHost) {
    this._host = host;
    this._fragmentFiber = host.getVInstance();
    let parent = this._fragmentFiber?.parent ?? null;
    while (parent) {
      if ((parent.type as any)?.__vuactFragment) {
        this._depth++;
      }
      parent = parent.parent ?? null;
    }
  }

  _getBoundaryNodes(): Node[] {
    if (this._unmounted || this._host.isHidden?.()) {
      return [];
    }
    const nodes: Node[] = [];
    collectBoundaryNodes(this._host.getSubTree(), nodes);
    return nodes;
  }

  _getDeepElements(): Element[] {
    if (this._unmounted || this._host.isHidden?.()) {
      return [];
    }
    const elements: Element[] = [];
    collectDeepElements(this._host.getSubTree(), elements);
    return elements;
  }

  _getAnchors(): { start: Node; end: Node } | null {
    if (this._unmounted) {
      return null;
    }
    return findFragmentAnchors(this._host.getSubTree());
  }

  _getParentNode(): Node | null {
    if (this._unmounted) {
      return null;
    }
    const anchors = this._getAnchors();
    if (anchors?.start.parentNode) {
      const parent = anchors.start.parentNode;
      if ((parent as any).__vuactDocumentContainer) {
        return (parent as any).__vuactDocumentContainer;
      }
      return parent;
    }
    const nodes = this._getBoundaryNodes();
    const first = nodes[0];
    if (first?.parentNode) {
      const parent = first.parentNode;
      if ((parent as any).__vuactDocumentContainer) {
        return (parent as any).__vuactDocumentContainer;
      }
      return parent;
    }
    const parent = findAnchorParentNode(this._host.getSubTree());
    if (parent && (parent as any).__vuactDocumentContainer) {
      return (parent as any).__vuactDocumentContainer;
    }
    return parent;
  }

  _addHandleToNode(node: Node) {
    if (node.nodeType !== 1) {
      return;
    }
    const element = node as any;
    if (!element.reactFragments) {
      element.reactFragments = new Set();
    }
    const set: Set<DOMFragmentInstance> = element.reactFragments;
    set.add(this);
    if (set.size > 1) {
      const ordered = Array.from(set).sort(
        (a, b) => (a._depth ?? 0) - (b._depth ?? 0)
      );
      set.clear();
      for (const item of ordered) {
        set.add(item);
      }
    }
  }

  _removeHandleFromNode(node: Node) {
    if (node.nodeType !== 1) {
      return;
    }
    const element = node as any;
    const set: Set<any> | undefined = element.reactFragments;
    if (!set) {
      return;
    }
    set.delete(this);
    if (set.size === 0) {
      delete element.reactFragments;
    }
  }

  _attachListenerToNode(
    record: StoredEventListener,
    node: Node,
    attachOptions: boolean | AddEventListenerOptions | undefined
  ) {
    node.addEventListener(record.type, record.attachedListener, attachOptions);
  }

  _detachListenerFromNode(
    record: StoredEventListener,
    node: Node,
    attachOptions: boolean | AddEventListenerOptions | undefined
  ) {
    node.removeEventListener(
      record.type,
      record.attachedListener,
      attachOptions
    );
  }

  syncChildren() {
    if (this._unmounted) {
      return;
    }
    const nextNodes = this._getBoundaryNodes().filter(
      (node) => node.nodeType === 1 || node.nodeType === 3
    );
    const previousNodes = this._nodes;
    if (
      previousNodes.length === nextNodes.length &&
      previousNodes.every((node, index) => node === nextNodes[index])
    ) {
      return;
    }
    const previousSet = new Set(previousNodes);
    const nextSet = new Set(nextNodes);

    for (const node of previousNodes) {
      if (!nextSet.has(node)) {
        this._removeHandleFromNode(node);
        if (this._eventListeners) {
          for (const record of this._eventListeners) {
            this._detachListenerFromNode(
              record,
              node,
              getAttachOptions(record.optionsOrUseCapture)
            );
          }
        }
        if (this._observers && node.nodeType === 1) {
          for (const observer of this._observers) {
            if (isIntersectionObserver(observer)) {
              schedulePendingIntersectionUnobserve(
                this,
                observer,
                node as Element
              );
            } else {
              observer.unobserve(node as Element);
            }
          }
        }
      }
    }

    for (const node of nextNodes) {
      if (!previousSet.has(node)) {
        if (this._eventListeners) {
          for (const record of this._eventListeners) {
            this._attachListenerToNode(
              record,
              node,
              getAttachOptions(record.optionsOrUseCapture)
            );
          }
        }
        if (this._observers && node.nodeType === 1) {
          for (const observer of this._observers) {
            if (isIntersectionObserver(observer)) {
              cancelPendingIntersectionUnobserve(
                this,
                observer,
                node as Element
              );
            }
            observer.observe(node as Element);
          }
        }
        this._addHandleToNode(node);
      }
    }

    this._nodes = nextNodes;
  }

  unmount() {
    if (this._unmounted) {
      return;
    }
    for (const node of this._nodes) {
      this._removeHandleFromNode(node);
      if (this._eventListeners) {
        for (const record of this._eventListeners) {
          this._detachListenerFromNode(
            record,
            node,
            getAttachOptions(record.optionsOrUseCapture)
          );
        }
      }
      if (this._observers && node.nodeType === 1) {
        for (const observer of this._observers) {
          cancelPendingIntersectionUnobserve(
            this,
            observer as any,
            node as Element
          );
          observer.unobserve(node as Element);
        }
      }
    }
    if (this._observers) {
      for (const observer of this._observers) {
        unobservePendingChildren(this, observer);
      }
    }
    for (const record of this._eventListeners ?? []) {
      record.cleanup?.();
    }
    this._eventListeners = null;
    this._observers = null;
    this._nodes = [];
    this._unmounted = true;
  }

  _findListener(
    type: string,
    listener: EventListener,
    optionsOrUseCapture: EventListenerOptionsOrUseCapture
  ): number {
    const listeners = this._eventListeners;
    if (!listeners) {
      return -1;
    }
    for (let i = 0; i < listeners.length; i++) {
      const item = listeners[i];
      if (
        item.type === type &&
        item.listener === listener &&
        listenerOptionsEqual(item.optionsOrUseCapture, optionsOrUseCapture)
      ) {
        return i;
      }
    }
    return -1;
  }

  _removeRecord(record: StoredEventListener) {
    const listeners = this._eventListeners;
    if (!listeners) {
      return;
    }
    const index = listeners.indexOf(record);
    if (index === -1) {
      return;
    }
    const attachOptions = getAttachOptions(record.optionsOrUseCapture);
    for (const node of this._getBoundaryNodes()) {
      this._detachListenerFromNode(record, node, attachOptions);
    }
    listeners.splice(index, 1);
    record.cleanup?.();
  }

  addEventListener(
    type: string,
    listener: EventListener,
    optionsOrUseCapture?: EventListenerOptionsOrUseCapture
  ) {
    let signal: AbortSignal | null = null;
    if (
      optionsOrUseCapture != null &&
      typeof optionsOrUseCapture !== 'boolean'
    ) {
      signal = (optionsOrUseCapture as AddEventListenerOptions).signal || null;
      if (signal !== null && signal.aborted) {
        return;
      }
    }
    this.syncChildren();
    if (this._eventListeners === null) {
      this._eventListeners = [];
    }
    if (this._findListener(type, listener, optionsOrUseCapture) !== -1) {
      return;
    }
    const fragmentInstance = this;
    let attachedListener = listener;
    const record: StoredEventListener = {
      type,
      listener,
      optionsOrUseCapture,
      attachedListener,
      cleanup: null,
    };
    if (isOnceOption(optionsOrUseCapture)) {
      attachedListener = function (this: EventTarget, event: Event) {
        fragmentInstance._removeRecord(record);
        if (typeof listener === 'function') {
          listener.call(this, event);
        } else {
          (listener as EventListenerObject).handleEvent(event);
        }
      };
      record.attachedListener = attachedListener;
    }
    if (signal !== null) {
      const onAbort = () => {
        fragmentInstance._removeRecord(record);
      };
      signal.addEventListener('abort', onAbort, { once: true });
      record.cleanup = () => {
        signal!.removeEventListener('abort', onAbort);
      };
    }
    this._eventListeners.push(record);
    const attachOptions = getAttachOptions(optionsOrUseCapture);
    for (const node of this._nodes) {
      this._attachListenerToNode(record, node, attachOptions);
    }
  }

  removeEventListener(
    type: string,
    listener: EventListener,
    optionsOrUseCapture?: EventListenerOptionsOrUseCapture
  ) {
    const index = this._findListener(type, listener, optionsOrUseCapture);
    if (index === -1 || !this._eventListeners) {
      return;
    }
    this._removeRecord(this._eventListeners[index]);
  }

  dispatchEvent(event: Event): boolean {
    const parentNode = this._getParentNode();
    if (
      !parentNode ||
      parentNode.nodeType === 9 ||
      parentNode.nodeType === 11
    ) {
      if (!parentNode) {
        return true;
      }
    }
    const listeners = this._eventListeners;
    if ((listeners !== null && listeners.length > 0) || !event.bubbles) {
      // Resolve the owner document explicitly: a Document has no
      // `ownerDocument`, and the temp node must not be inserted into a
      // Document/DocumentFragment (which do not accept arbitrary children).
      const ownerDocument =
        parentNode.nodeType === 9
          ? (parentNode as Document)
          : (parentNode.ownerDocument ??
            (typeof document !== 'undefined' ? document : null));
      const temp = (ownerDocument ?? document).createTextNode('');
      if (listeners) {
        for (const record of listeners) {
          temp.addEventListener(
            record.type,
            record.attachedListener,
            getAttachOptions(record.optionsOrUseCapture) as any
          );
        }
      }
      let stoppedBySelf = false;
      const stopAtFragment = (e: Event) => {
        if (e.cancelBubble) {
          stoppedBySelf = true;
          return;
        }
        e.stopPropagation();
      };
      if (event.bubbles) {
        temp.addEventListener(event.type, stopAtFragment);
      }
      // Keep the temp node detached: inserting it into the host parent is only
      // needed to simulate DOM bubbling, and the parent is dispatched a clone
      // of the event below.
      const cancelable = temp.dispatchEvent(event);
      if (event.bubbles) {
        temp.removeEventListener(event.type, stopAtFragment);
      }
      if (listeners) {
        for (const record of listeners) {
          temp.removeEventListener(
            record.type,
            record.attachedListener,
            getAttachOptions(record.optionsOrUseCapture) as any
          );
        }
      }
      if (event.bubbles && !stoppedBySelf) {
        const parentEvent = cloneEventForBubbling(event);
        const parentCancelable = parentNode.dispatchEvent(parentEvent);
        return cancelable && parentCancelable;
      }
      return cancelable;
    }
    return (parentNode as EventTarget).dispatchEvent(event);
  }

  focus(focusOptions?: FocusOptions) {
    for (const element of this._getDeepElements()) {
      if (setFocusIfFocusable(element, focusOptions)) {
        break;
      }
    }
  }

  focusLast(focusOptions?: FocusOptions) {
    const elements = this._getDeepElements();
    for (let i = elements.length - 1; i >= 0; i--) {
      if (setFocusIfFocusable(elements[i], focusOptions)) {
        break;
      }
    }
  }

  blur() {
    const nodes = this._getBoundaryNodes();
    const ownerDocument = nodes[0]?.ownerDocument ?? document;
    const activeElement = ownerDocument.activeElement;
    if (activeElement === null) {
      return;
    }
    for (const element of this._getDeepElements()) {
      if (element === activeElement || element.contains(activeElement)) {
        (activeElement as HTMLElement).blur();
        return;
      }
    }
  }

  observeUsing(observer: IntersectionObserver | ResizeObserver) {
    this.syncChildren();
    if (__DEV__) {
      const elements = this._nodes.filter((node) => node.nodeType === 1);
      const hasText = this._nodes.some((node) => node.nodeType === 3);
      if (hasText && elements.length === 0) {
        console.error(
          'observeUsing() was called on a FragmentInstance with only text children. ' +
            'Observers do not work on text nodes.'
        );
      }
    }
    if (this._observers === null) {
      this._observers = new Set();
    }
    this._observers.add(observer);
    for (const node of this._nodes) {
      if (node.nodeType === 1) {
        if (isIntersectionObserver(observer)) {
          cancelPendingIntersectionUnobserve(this, observer, node as Element);
        }
        observer.observe(node as Element);
      }
    }
  }

  unobserveUsing(observer: IntersectionObserver | ResizeObserver) {
    const observers = this._observers;
    if (observers === null || !observers.has(observer)) {
      if (__DEV__) {
        console.error(
          'You are calling unobserveUsing() with an observer that is not being observed with this fragment ' +
            'instance. First attach the observer with observeUsing()'
        );
      }
      return;
    }
    observers.delete(observer);
    for (const node of this._getBoundaryNodes()) {
      if (node.nodeType === 1) {
        observer.unobserve(node as Element);
      }
    }
    unobservePendingChildren(this, observer);
  }

  getClientRects(): DOMRect[] {
    const rects: DOMRect[] = [];
    for (const node of this._getBoundaryNodes()) {
      if (node.nodeType === 3) {
        const textNode = node as Text;
        const range = textNode.ownerDocument.createRange();
        range.selectNodeContents(textNode);
        rects.push(...Array.from(range.getClientRects()));
      } else if (node.nodeType === 1) {
        rects.push(...Array.from((node as Element).getClientRects()));
      }
    }
    return rects;
  }

  getRootNode(getRootNodeOptions?: { composed: boolean }) {
    if (this._unmounted) {
      return this;
    }
    const parentNode = this._getParentNode();
    if (!parentNode) {
      return this;
    }
    return parentNode.getRootNode(getRootNodeOptions);
  }

  compareDocumentPosition(otherNode: Node): number {
    if (this._unmounted) {
      return Node.DOCUMENT_POSITION_DISCONNECTED;
    }
    const parentNode = this._getParentNode();
    if (!parentNode) {
      return Node.DOCUMENT_POSITION_DISCONNECTED;
    }
    const children = this._getBoundaryNodes();
    if (children.length === 0) {
      const anchors = this._getAnchors();
      const emptyParent = anchors?.start.parentNode ?? parentNode;
      let result: number;
      const parentResult = emptyParent.compareDocumentPosition(otherNode);
      if (emptyParent === otherNode) {
        result = Node.DOCUMENT_POSITION_CONTAINS;
      } else if (parentResult & Node.DOCUMENT_POSITION_CONTAINED_BY) {
        const nextSibling = nextMeaningfulSibling(
          anchors?.end ?? anchors?.start ?? null
        );
        if (nextSibling === null) {
          result = Node.DOCUMENT_POSITION_PRECEDING;
        } else {
          const nextResult = nextSibling.compareDocumentPosition(otherNode);
          if (
            nextResult === 0 ||
            nextResult & Node.DOCUMENT_POSITION_FOLLOWING
          ) {
            result = Node.DOCUMENT_POSITION_FOLLOWING;
          } else {
            result = Node.DOCUMENT_POSITION_PRECEDING;
          }
        }
      } else {
        result = parentResult;
      }
      result |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
      return result;
    }
    const firstNode = children[0];
    const lastNode = children[children.length - 1];
    const firstNodeIsContained =
      parentNode.compareDocumentPosition(firstNode) &
      Node.DOCUMENT_POSITION_CONTAINED_BY;
    const lastNodeIsContained =
      parentNode.compareDocumentPosition(lastNode) &
      Node.DOCUMENT_POSITION_CONTAINED_BY;
    const firstResult = firstNode.compareDocumentPosition(otherNode);
    const lastResult = lastNode.compareDocumentPosition(otherNode);
    const otherNodeIsFirstOrLastChild =
      (firstNodeIsContained && firstNode === otherNode) ||
      (lastNodeIsContained && lastNode === otherNode);
    const otherNodeIsFirstOrLastChildDisconnected =
      (!firstNodeIsContained && firstNode === otherNode) ||
      (!lastNodeIsContained && lastNode === otherNode);
    const otherNodeIsWithinFirstOrLastChild =
      (firstResult & Node.DOCUMENT_POSITION_CONTAINED_BY) !== 0 ||
      (lastResult & Node.DOCUMENT_POSITION_CONTAINED_BY) !== 0;
    const otherNodeIsBetweenFirstAndLastChildren =
      firstNodeIsContained &&
      lastNodeIsContained &&
      (firstResult & Node.DOCUMENT_POSITION_FOLLOWING) !== 0 &&
      (lastResult & Node.DOCUMENT_POSITION_PRECEDING) !== 0;
    let result: number = Node.DOCUMENT_POSITION_DISCONNECTED;
    if (
      otherNodeIsFirstOrLastChild ||
      otherNodeIsWithinFirstOrLastChild ||
      otherNodeIsBetweenFirstAndLastChildren
    ) {
      result = Node.DOCUMENT_POSITION_CONTAINED_BY;
    } else if (otherNodeIsFirstOrLastChildDisconnected) {
      result = Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
    } else {
      result = firstResult;
    }
    if (
      result & Node.DOCUMENT_POSITION_DISCONNECTED ||
      result & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC
    ) {
      return result;
    }
    return result;
  }

  scrollIntoView(alignToTop?: boolean) {
    if (typeof alignToTop === 'object') {
      throw new Error(
        'FragmentInstance.scrollIntoView() does not support ' +
          'scrollIntoViewOptions. Use the alignToTop boolean instead.'
      );
    }
    const resolvedAlignToTop = alignToTop !== false;
    const children = this._getBoundaryNodes();
    if (children.length === 0) {
      const anchors = this._getAnchors();
      const prevSibling = previousMeaningfulSibling(anchors?.start ?? null);
      const nextSibling = nextMeaningfulSibling(anchors?.end ?? null);
      const target = resolvedAlignToTop
        ? nextSibling || prevSibling
        : prevSibling || nextSibling;
      if (target) {
        if (target.nodeType === 3) {
          scrollTextNodeIntoView(target as Text, resolvedAlignToTop);
        } else if (target.nodeType === 1) {
          (target as Element).scrollIntoView(alignToTop);
        }
        return;
      }
      const parentNode = anchors?.start.parentNode ?? this._getParentNode();
      if (!parentNode) {
        return;
      }
      if (parentNode.nodeType === 9) {
        return;
      }
      if (parentNode.nodeType === 11) {
        const fragment = parentNode as DocumentFragment;
        const host = 'host' in fragment ? (fragment as ShadowRoot).host : null;
        if (host) {
          host.scrollIntoView(alignToTop);
        } else if (__DEV__) {
          console.warn(
            'You are attempting to scroll a FragmentInstance that is only ' +
              'mounted inside a detached DocumentFragment. No scroll was ' +
              'performed.'
          );
        }
        return;
      }
      if (parentNode.nodeType === 1) {
        (parentNode as Element).scrollIntoView(alignToTop);
      }
      return;
    }
    let i = resolvedAlignToTop ? children.length - 1 : 0;
    while (i !== (resolvedAlignToTop ? -1 : children.length)) {
      const child = children[i];
      if (child.nodeType === 3) {
        scrollTextNodeIntoView(child as Text, resolvedAlignToTop);
      } else if (child.nodeType === 1) {
        (child as Element).scrollIntoView(alignToTop);
      }
      i += resolvedAlignToTop ? -1 : 1;
    }
  }
}

export const createDOMFragmentInstance: CreateFragmentInstance = (
  host: VuactFragmentHost
) => {
  return new DOMFragmentInstance(host);
};
