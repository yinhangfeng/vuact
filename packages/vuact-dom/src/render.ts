import {
  render as vRender,
  hydrate as vHydrate,
  setIsHydratingEnabled,
  createVNode,
  createApp,
  getCurrentInstance,
  type AppContext,
  Static,
} from 'vue';
import {
  reactToVue,
  useConfigProvider,
  getComponentStackFromVueInstance,
  getRootOptionsFromVueInstance,
  beginHydrationIdScope,
  endHydrationIdScope,
  type VuactConfig,
} from 'vuact';
import type { Container, Renderer } from 'react-dom';
import type ReactDOM from 'react-dom';
import {
  createDOMFragmentInstance,
  getDocumentSingletonElement,
} from './fragment-instance';
import {
  isHydrationDiagnosticsEnabled,
  captureHydrationSnapshot,
  captureVNodeHydrationArtifacts,
  reportHydrationMismatches,
  type SuppressedHostArtifact,
} from './hydration-diagnostics';
import {
  clearDocumentSingletonInitialContent,
  resetDocumentSingletonState,
} from './components/document-singletons';
import { warnHoistableNativeElement } from './components/document-metadata';

let globalIdPrefix = 0;

// Shared application context reused by every root. Each `createApp(...)` call
// allocates an app instance; the Vue runtime only needs `_context` for the root
// vnode, so a single lazily created context avoids leaking one app per root.
let sharedAppContext: AppContext | null = null;

function getSharedAppContext(): AppContext {
  if (!sharedAppContext) {
    sharedAppContext = createApp({ render: () => null })._context;
  }
  return sharedAppContext;
}

export function getRootAppContext(vAppContext?: AppContext): AppContext {
  return vAppContext ?? getSharedAppContext();
}

export function setupIdPrefix(prefix?: string) {
  const instance = getCurrentInstance() as any;
  if (!instance) {
    return;
  }
  const ids = instance.ids;
  ids[0] = `${prefix ? prefix + '_' : ''}${globalIdPrefix++}_${ids[0]}`;
  instance._$vuactIdentifierPrefix = prefix ?? '';
  if (instance.root) {
    instance.root._$vuactIdentifierPrefix = prefix ?? '';
  }
}

export interface VuactRootErrorOptions {
  onCaughtError?: (
    error: unknown,
    errorInfo: { componentStack: string }
  ) => void;
  onUncaughtError?: (
    error: unknown,
    errorInfo: { componentStack: string }
  ) => void;
  onRecoverableError?: (
    error: unknown,
    errorInfo: { componentStack: string }
  ) => void;
}

// Resolve the per-root options attached to the Vue root instance/vnode.
// `exposedInstance` may be the internal instance or a vnode wrapper whose
// inner instance lives on `_`; the reader in vuact only unwraps `$`, and its
// config fallback can retain a stale previous root's options, so prefer the
// per-root instance/vnode options before consulting the reader or config.
function resolveRootOptions(exposedInstance: any): any {
  const inst = exposedInstance?._ ?? exposedInstance?.$ ?? exposedInstance;
  const rootInst = inst?.root || inst;
  const perRoot =
    rootInst?.__vuactRootOptions || rootInst?.vnode?.__vuactRootOptions;
  if (perRoot) {
    return perRoot;
  }
  return getRootOptionsFromVueInstance(exposedInstance);
}

export function installRootErrorHandler(
  appContext: AppContext,
  rootErrorOptions?: VuactRootErrorOptions
) {
  const config = appContext.config as any;
  // Note: the per-root options are stamped on the root vnode/instance, not on
  // the shared app config. The app context is reused across roots, so writing
  // the options there would leak one root's callbacks into another root's
  // error resolution.
  if (config.__vuactErrorHandlerInstalled) {
    return;
  }
  config.__vuactErrorHandlerInstalled = true;
  const previousErrorHandler = config.errorHandler;
  config.errorHandler = (
    error: unknown,
    exposedInstance: any,
    info: string
  ) => {
    const rootOptions = resolveRootOptions(exposedInstance);
    const errorInfo = {
      componentStack: getComponentStackFromVueInstance(exposedInstance),
    };
    if (rootOptions?.onUncaughtError) {
      rootOptions.onUncaughtError(error, errorInfo);
      return;
    }
    if (previousErrorHandler) {
      previousErrorHandler(error, exposedInstance, info);
      return;
    }
    console.error(error);
  };
}

export function VuactRootComponent(props: { children?: any }) {
  return props.children;
}

const VuactSyncRoot = reactToVue(VuactRootComponent, {
  useConfig: () => {
    const current = getCurrentInstance() as any;
    setupIdPrefix(current?.props?.identifierPrefix);
    return useConfigProvider(current?.props?.config);
  },
});

VuactSyncRoot.props = {
  config: Object,
  identifierPrefix: String,
};

export function createRootNode(
  element: any,
  config?: VuactConfig,
  identifierPrefix?: string,
  rootErrorOptions?: VuactRootErrorOptions
) {
  const vnode = createVNode(VuactSyncRoot, {
    children: element,
    config,
    identifierPrefix,
  });
  if (rootErrorOptions) {
    (vnode as any).__vuactRootOptions = rootErrorOptions;
  }
  return vnode;
}

export function resolveRootNamespace(container: Container | null) {
  const node = container as Element | null;
  const namespaceURI = node?.namespaceURI;
  if (namespaceURI === 'http://www.w3.org/2000/svg') {
    return node?.localName?.toLowerCase() === 'foreignobject'
      ? undefined
      : 'svg';
  }
  if (namespaceURI === 'http://www.w3.org/1998/Math/MathML') return 'mathml';
  return undefined;
}

function addDomDescendants(node: Node, keep: Set<Node>) {
  if (node.nodeType === 1) {
    const children = (node as Element).querySelectorAll('*');
    for (let i = 0; i < children.length; i++) {
      const child = children[i];
      if (child.firstChild == null) {
        keep.add(child);
      }
    }
    let current: Node | null = node.firstChild;
    while (current) {
      keep.add(current);
      current = current.nextSibling;
    }
  }
}

function collectLiveHydrationNodes(
  vnode: any,
  keep: Set<Node>,
  visited: Set<any>
) {
  if (!vnode || typeof vnode !== 'object') {
    return;
  }
  if (Array.isArray(vnode)) {
    for (const child of vnode) {
      collectLiveHydrationNodes(child, keep, visited);
    }
    return;
  }
  if (visited.has(vnode)) {
    return;
  }
  visited.add(vnode);
  if (vnode.el && vnode.el.nodeType) {
    keep.add(vnode.el);
  }
  if (vnode.anchor && vnode.anchor.nodeType) {
    keep.add(vnode.anchor);
  }
  if (vnode.component) {
    collectLiveHydrationNodes(vnode.component.subTree, keep, visited);
  }
  if (
    vnode.el &&
    vnode.el.nodeType === 1 &&
    vnode.__vuactReactProps?.suppressHydrationWarning === true
  ) {
    let current: Node | null = vnode.el.firstChild;
    while (current) {
      keep.add(current);
      current = current.nextSibling;
    }
  }
  if (vnode.type === Static) {
    let node = vnode.el;
    const end = vnode.anchor;
    while (node) {
      keep.add(node);
      if (node === end) break;
      node = node.nextSibling;
    }
    return;
  }
  const children = vnode.children;
  if (Array.isArray(children)) {
    for (const child of children) {
      collectLiveHydrationNodes(child, keep, visited);
    }
  } else if (
    vnode.el &&
    vnode.el.nodeType === 1 &&
    (typeof children === 'string' ||
      typeof children === 'number' ||
      typeof children === 'bigint' ||
      typeof vnode.props?.innerHTML === 'string')
  ) {
    // Text / innerHTML host children are not represented as child vnodes.
    let current: Node | null = vnode.el.firstChild;
    while (current) {
      keep.add(current);
      if (current.nodeType === 1) {
        addDomDescendants(current as Element, keep);
      }
      current = current.nextSibling;
    }
  }
}

function pruneUnreferencedDom(node: Node, keep: Set<Node>, isRoot: boolean) {
  let child = node.firstChild;
  while (child) {
    const next = child.nextSibling;
    if (!keep.has(child)) {
      node.removeChild(child);
    } else if (child.nodeType === 1) {
      pruneUnreferencedDom(child, keep, false);
    }
    child = next;
  }
}

function renameHydrationFragmentMarkers(container: Node): () => void {
  const changed: Array<{ node: Comment; data: string }> = [];
  const walk = (parent: Node) => {
    const stack: Comment[] = [];
    let child = parent.firstChild;
    while (child) {
      if (child.nodeType === 8) {
        const comment = child as Comment;
        if (comment.data === '$') {
          stack.push(comment);
        } else if (comment.data === '/$') {
          if (stack.length > 0) {
            const open = stack.pop()!;
            changed.push({ node: open, data: '$' });
            changed.push({ node: comment, data: '/$' });
            open.data = '[';
            comment.data = ']';
          }
        }
      } else if (child.nodeType === 1) {
        walk(child);
      }
      child = child.nextSibling;
    }
  };
  walk(container);
  let restored = false;
  return () => {
    if (restored) {
      return;
    }
    restored = true;
    for (const entry of changed) {
      entry.node.data = entry.data;
    }
  };
}

function cleanupHydrationDom(
  rootVnode: any,
  container: Node | null,
  preservedComments?: Set<Node>
) {
  if (!container) {
    return;
  }
  const liveRoot = (container as any)._vnode || rootVnode;
  const keep = new Set<Node>([container]);
  collectLiveHydrationNodes(liveRoot, keep, new Set());
  if (preservedComments) {
    for (const comment of preservedComments) {
      keep.add(comment);
    }
  }
  pruneUnreferencedDom(container, keep, true);
}

function prepareHydrationTextSeparators(
  container: Node,
  preserved: Set<Node>
): () => void {
  const groups = new Map<
    Node,
    { parent: Node; start: Node; comments: Comment[] }
  >();
  const walk = (parent: Node) => {
    let child = parent.firstChild;
    while (child) {
      if (child.nodeType === 1) {
        walk(child);
        child = child.nextSibling;
        continue;
      }
      if (child.nodeType === 8 && (child as Comment).data === ' ') {
        const comment = child as Comment;
        preserved.add(comment);
        const left = comment.previousSibling;
        const right = comment.nextSibling;
        if (left && left.nodeType === 3 && right && right.nodeType === 3) {
          (left as Text).data += (right as Text).data;
          let group = groups.get(left);
          if (!group) {
            group = { parent, start: left, comments: [] };
            groups.set(left, group);
          }
          group.comments.push(comment);
          parent.removeChild(comment);
          parent.removeChild(right);
          child = left.nextSibling;
          continue;
        }
      }
      child = child.nextSibling;
    }
  };
  walk(container);
  let restored = false;
  return () => {
    if (restored) {
      return;
    }
    restored = true;
    for (const group of groups.values()) {
      let target = group.start.nextSibling;
      for (const comment of group.comments) {
        if (!target || target.parentNode !== group.parent) {
          break;
        }
        group.parent.insertBefore(comment, target);
        target = target.nextSibling;
      }
    }
  };
}

function syncHydratedFormActionProps(vnode: any) {
  if (Array.isArray(vnode)) {
    for (const child of vnode) {
      syncHydratedFormActionProps(child);
    }
    return;
  }
  if (!vnode || typeof vnode !== 'object') {
    return;
  }
  const type = vnode.type;
  if (typeof type === 'string') {
    const el = vnode.el as HTMLElement | null;
    const reactProps = vnode.__vuactReactProps;
    if (el && reactProps && el.nodeType === 1) {
      if (typeof reactProps.formAction === 'function') {
        Object.defineProperty(el, '_$formAction', {
          enumerable: false,
          value: reactProps.formAction,
          configurable: true,
        });
      }
      if (reactProps.formTarget != null) {
        el.setAttribute('formtarget', String(reactProps.formTarget));
      }
      if (reactProps.formEncType != null) {
        el.setAttribute('formenctype', String(reactProps.formEncType));
      }
      if (reactProps.formMethod != null) {
        el.setAttribute('formmethod', String(reactProps.formMethod));
      }
    }
    if (Array.isArray(vnode.children)) {
      syncHydratedFormActionProps(vnode.children);
    }
    return;
  }
  if (vnode.component) {
    syncHydratedFormActionProps(vnode.component.subTree);
    return;
  }
  if (Array.isArray(vnode.children)) {
    syncHydratedFormActionProps(vnode.children);
  }
}

type ServerTextLayoutEntry = { nodeType: 3 | 8; data: string };

function captureServerTextLayouts(
  root: Element,
  layouts: Map<Element, ServerTextLayoutEntry[]>
) {
  const stack: Element[] = [root];
  while (stack.length > 0) {
    const element = stack.pop()!;
    let onlyTextLike = true;
    const layout: ServerTextLayoutEntry[] = [];
    for (const child of Array.from(element.childNodes)) {
      if (child.nodeType === 3 || child.nodeType === 8) {
        layout.push({
          nodeType: child.nodeType as 3 | 8,
          data:
            child.nodeType === 3
              ? (child as Text).data
              : (child as Comment).data,
        });
      } else {
        onlyTextLike = false;
        break;
      }
    }
    if (onlyTextLike) {
      layouts.set(element, layout);
    }
    for (const child of Array.from(element.children)) {
      stack.push(child);
    }
  }
}

function restoreServerTextLayout(
  element: Element,
  layout: ServerTextLayoutEntry[]
) {
  const doc = element.ownerDocument;
  while (element.firstChild) {
    element.removeChild(element.firstChild);
  }
  for (const entry of layout) {
    if (entry.nodeType === 3) {
      element.appendChild(doc.createTextNode(entry.data));
    } else {
      element.appendChild(doc.createComment(entry.data));
    }
  }
}

function restoreSuppressedHydrationDoms(
  suppressedHosts: SuppressedHostArtifact[],
  layouts: Map<Element, ServerTextLayoutEntry[]>
) {
  for (const host of suppressedHosts) {
    const el = host.el;
    if (!el) {
      continue;
    }
    const originalLayout = layouts.get(el);
    if (originalLayout === undefined) {
      continue;
    }
    if (host.snapshot.html !== undefined) {
      continue;
    }
    const clientChildren = host.snapshot.children;
    if (!clientChildren.every((child) => child.kind === 'text')) {
      continue;
    }
    const clientHasText = clientChildren.length > 0;
    const serverHasText = originalLayout.some(
      (entry) => entry.nodeType === 3 && entry.data !== ''
    );
    if (clientHasText) {
      // React 19 suppresses and does not patch text mismatches on
      // suppressHydrationWarning hosts. Restore the server text nodes.
      restoreServerTextLayout(el, originalLayout);
    } else if (serverHasText) {
      // A server-only text node is not suppressible; React discards the
      // server tree and renders the client (empty) children.
      el.textContent = '';
    }
  }
}

export function _render(
  element: any,
  container: Container | null,
  callback?: () => void,
  options?: {
    isHydrate?: boolean;
    config?: VuactConfig;
    identifierPrefix?: string;
    vAppContext?: AppContext;
    rootErrorOptions?: VuactRootErrorOptions;
  }
) {
  const isDocumentContainer = container?.nodeType === 9;
  const ownerDocument =
    container?.nodeType === 9
      ? (container as Document)
      : (container?.ownerDocument ?? null);
  const isDocumentElementContainer =
    container?.nodeType === 1 && container === ownerDocument?.documentElement;
  const isDocumentHeadContainer =
    container?.nodeType === 1 && container === ownerDocument?.head;
  const isDocumentBodyContainer =
    container?.nodeType === 1 && container === ownerDocument?.body;
  const isDocumentRootContainer =
    isDocumentContainer ||
    isDocumentElementContainer ||
    isDocumentHeadContainer ||
    isDocumentBodyContainer;
  let renderContainer: any = container;
  if (isDocumentContainer) {
    renderContainer =
      (container as any).__vuactDocumentRenderContainer ??
      (container as Document).createElement('div');
    (renderContainer as any).__vuactDocumentContainer = container;
    (container as any).__vuactDocumentRenderContainer = renderContainer;
  }
  const firstContainerRender = !(renderContainer as any)?._vnode;
  if (isDocumentRootContainer && ownerDocument && firstContainerRender) {
    resetDocumentSingletonState(ownerDocument);
    if (isDocumentHeadContainer) {
      clearDocumentSingletonInitialContent(ownerDocument, 'head');
    } else if (isDocumentBodyContainer) {
      clearDocumentSingletonInitialContent(ownerDocument, 'body');
    }
  }
  const root = createRootNode(
    element,
    {
      asyncMode: false,
      createFragmentInstance: createDOMFragmentInstance,
      validateHostElement: warnHoistableNativeElement,
      ...options?.config,
      ...(isDocumentRootContainer && ownerDocument
        ? {
            documentRoot: true,
            documentContainer: ownerDocument,
          }
        : null),
    },
    options?.identifierPrefix,
    options?.rootErrorOptions
  );
  const appContext = getRootAppContext(options?.vAppContext);
  installRootErrorHandler(appContext, options?.rootErrorOptions);
  root.appContext = appContext;
  const namespace = resolveRootNamespace(container);
  if (options?.isHydrate && !isDocumentContainer) {
    // Capture the server markup before Vue starts patching so client mismatch
    // diagnostics can report what was actually rendered on the server.
    // Diagnostics default to NODE_ENV === 'development' (see
    // isHydrationDiagnosticsEnabled); production skips snapshot capture, the
    // per-element `_$vuact` marking pass and mismatch reporting entirely —
    // unless explicitly enabled via VUACT_HYDRATION_DIAGNOSTICS=1.
    // One gate decision for the whole hydration: every capture/marking/report
    // step below must be skipped together when diagnostics are off.
    const hydrateDiagnosticsEnabled = isHydrationDiagnosticsEnabled();
    const serverSnapshot =
      hydrateDiagnosticsEnabled && container
        ? captureHydrationSnapshot(container as Node)
        : null;
    const hydrationPreservedComments = new Set<Node>();
    const serverTextLayouts = new Map<Element, ServerTextLayoutEntry[]>();
    if (
      hydrateDiagnosticsEnabled &&
      container &&
      (container as Node).nodeType === 1
    ) {
      captureServerTextLayouts(container as Element, serverTextLayouts);
    }
    const restoreHydrationMarkers = container
      ? renameHydrationFragmentMarkers(container as Node)
      : null;
    const restoreHydrationTextSeparators = container
      ? prepareHydrationTextSeparators(
          container as Node,
          hydrationPreservedComments
        )
      : null;
    let hydrationMarkersRestored = false;
    const restoreHydrationMarkerComments = () => {
      if (!hydrationMarkersRestored) {
        hydrationMarkersRestored = true;
        restoreHydrationTextSeparators?.();
        restoreHydrationMarkers?.();
      }
    };
    if (
      hydrateDiagnosticsEnabled &&
      container &&
      (container as Node).nodeType === 1
    ) {
      const elements = [container as Element].concat(
        Array.from((container as Element).querySelectorAll('*'))
      );
      for (const element of elements) {
        if (!(element as any)._$vuact) {
          Object.defineProperty(element, '_$vuact', {
            enumerable: false,
            configurable: true,
            value: true,
          });
        }
      }
    }
    // vue 3.6 直接调用 hydrate 前需要显式开启 hydration（createSSRApp 内部会设置）
    // vue 3.5 没有导出 setIsHydratingEnabled，hydrate 自己管理该状态，降级成 noop
    const setHydratingEnabled: (enabled: boolean) => void =
      typeof setIsHydratingEnabled === 'function'
        ? setIsHydratingEnabled
        : () => {};
    let hydrationEnabledRestored = false;
    const restoreHydratingEnabled = () => {
      if (!hydrationEnabledRestored) {
        hydrationEnabledRestored = true;
        setHydratingEnabled(false);
      }
    };
    try {
      setHydratingEnabled(true);
      // Vue emits a generic dev warning when hydration patches mismatches.
      // React reports those through the structured diagnostics below, and
      // suppressHydrationWarning intentionally silences them altogether.
      const originalConsoleError = console.error;
      console.error = (...args: unknown[]) => {
        if (
          args.length === 1 &&
          args[0] === 'Hydration completed but contains mismatches.'
        ) {
          // 诊断开启时由结构化报告（reportHydrationMismatches）接管这条泛化告警；
          // 关闭时保留它，避免生产构建/显式关闭场景下水合失败完全静默。
          if (!hydrateDiagnosticsEnabled) {
            originalConsoleError.apply(console, args as any);
          }
          return;
        }
        originalConsoleError.apply(console, args as any);
      };
      let hydrateResult: any;
      let hydrationIdScopeOpen = false;
      try {
        beginHydrationIdScope();
        hydrationIdScopeOpen = true;
        try {
          hydrateResult = vHydrate(root as any, container as any);
        } finally {
          console.error = originalConsoleError;
        }
        if (!hydrateResult || typeof hydrateResult.then !== 'function') {
          endHydrationIdScope();
          hydrationIdScopeOpen = false;
          restoreHydrationMarkerComments();
        }
      } catch (err) {
        if (hydrationIdScopeOpen) {
          endHydrationIdScope();
          hydrationIdScopeOpen = false;
        }
        restoreHydrationMarkerComments();
        restoreHydratingEnabled();
        throw err;
      }
      const finishHydration = () => {
        if (hydrationIdScopeOpen) {
          endHydrationIdScope();
          hydrationIdScopeOpen = false;
        }
        restoreHydrationMarkerComments();
        restoreHydratingEnabled();
        cleanupHydrationDom(
          root,
          (container as Node) ?? null,
          hydrationPreservedComments
        );
        syncHydratedFormActionProps(root);
        const ownerDocument =
          (container as Node | null)?.ownerDocument ??
          (typeof document !== 'undefined' ? document : null);
        const replayQueue = ownerDocument
          ? (ownerDocument as any).$$reactFormReplay
          : null;
        if (Array.isArray(replayQueue) && replayQueue.length > 0) {
          const remaining: any[] = [];
          const containerNode = container as Node | null;
          for (const entry of replayQueue) {
            const form = entry?.[0] as HTMLFormElement | undefined;
            const submitter = entry?.[1] as HTMLElement | null | undefined;
            const isInContainer =
              form != null &&
              (containerNode === form ||
                (containerNode != null &&
                  typeof containerNode.contains === 'function' &&
                  containerNode.contains(form)));
            if (!isInContainer) {
              remaining.push(entry);
              continue;
            }
            const replayEvent = new Event('submit', {
              bubbles: true,
              cancelable: true,
            });
            (replayEvent as any).submitter = submitter ?? null;
            form.dispatchEvent(replayEvent);
          }
          (ownerDocument as any).$$reactFormReplay =
            remaining.length > 0 ? remaining : undefined;
        }
      };
      if (hydrateResult && typeof hydrateResult.then === 'function') {
        hydrateResult.then(finishHydration, finishHydration);
      } else {
        Promise.resolve().then(finishHydration);
      }
      if (hydrateDiagnosticsEnabled && container) {
        cleanupHydrationDom(
          root,
          container as Node,
          hydrationPreservedComments
        );
        const suppressedHosts: SuppressedHostArtifact[] = [];
        const artifacts = captureVNodeHydrationArtifacts(root, suppressedHosts);
        restoreSuppressedHydrationDoms(suppressedHosts, serverTextLayouts);
        reportHydrationMismatches(
          serverSnapshot,
          container as Node,
          options?.rootErrorOptions,
          artifacts.snapshots,
          false,
          artifacts.display
        );
      }
    } catch (err) {
      restoreHydratingEnabled();
      options?.rootErrorOptions?.onRecoverableError?.(err, {
        componentStack: '',
      });
      // A failed hydration may have left partially patched nodes alongside the
      // old SSR markup. Unmount the stale root and drop the partial/old DOM
      // before remounting the full client tree so the fallback does not keep
      // stale server nodes or a broken component instance around.
      const fallbackContainer = isDocumentContainer
        ? renderContainer
        : container;
      (vRender as any)(null, fallbackContainer, namespace);
      if (fallbackContainer) {
        fallbackContainer.innerHTML = '';
      }
      (vRender as any)(root, fallbackContainer, namespace);
    }
    if (root.component) {
      (root.component as any).__vuactRootOptions = options?.rootErrorOptions;
    }
  } else {
    if (isDocumentContainer) {
      (vRender as any)(root, renderContainer, namespace);
    } else {
      if (container && !isDocumentRootContainer && !(container as any)._vnode) {
        (container as any).innerHTML = '';
      }
      (vRender as any)(root, container, namespace);
    }
  }

  if (isDocumentContainer) {
    (container as any).__vuactDocumentRenderContainer = renderContainer;
  }

  const vnode = root.component?.subTree;

  let instance: any = null;
  if (vnode) {
    if (vnode.component) {
      instance = vnode.component.exposed?.instance ?? null;
      if (!instance && isDocumentRootContainer) {
        instance = getDocumentSingletonElement(vnode) ?? vnode.el ?? null;
      }
    } else {
      instance = vnode.el ?? null;
    }
  }

  if (typeof callback === 'function') {
    callback.call(instance);
  }

  return instance;
}

export const render: Renderer = function render(
  element: any,
  container: Container | null,
  callback?: () => void
) {
  return _render(element, container, callback);
};

export const hydrate: Renderer = function hydrate(
  element: any,
  container: Container | null,
  callback?: () => void
) {
  return _render(element, container, callback, {
    isHydrate: true,
  });
};

export const unmountComponentAtNode: typeof ReactDOM.unmountComponentAtNode =
  function unmountComponentAtNode(container: Element | DocumentFragment) {
    const renderContainer =
      (container as any)?.__vuactDocumentRenderContainer ?? container;
    if (!(renderContainer as any)?._vnode) {
      return false;
    }
    const documentContainer =
      container?.nodeType === 9 ? (container as unknown as Document) : null;
    vRender(null, renderContainer as any);
    if (documentContainer) {
      resetDocumentSingletonState(documentContainer);
      (documentContainer as any).__vuactDocumentRenderContainer = undefined;
      const documentElement = documentContainer.documentElement;
      if (documentElement) {
        // Legacy unmountComponentAtNode semantics (React 18): removing the
        // document root detaches <html> entirely. The modern root.unmount API
        // in root.ts retains singleton nodes instead.
        if (documentElement.parentNode === documentContainer) {
          documentContainer.removeChild(documentElement);
        }
      }
    }
    return true;
  };
