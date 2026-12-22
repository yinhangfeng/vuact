import {
  render as vRender,
  hydrate as vHydrate,
  setIsHydratingEnabled,
  createVNode,
  createApp,
  getCurrentInstance,
  type AppContext,
} from 'vue';
import {
  reactToVue,
  useConfigProvider,
  getComponentStackFromVueInstance,
  getRootOptionsFromVueInstance,
  type VuactConfig,
} from 'vuact';
import type { Container, Renderer } from 'react-dom';
import type ReactDOM from 'react-dom';
import {
  createDOMFragmentInstance,
  getDocumentSingletonElement,
} from './fragment-instance';
import {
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

export function installRootErrorHandler(appContext: AppContext) {
  const config = appContext.config as any;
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
    const rootOptions =
      getRootOptionsFromVueInstance(exposedInstance) ||
      config.__vuactRootOptions;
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
  const namespaceURI = (container as Element | null)?.namespaceURI;
  if (namespaceURI === 'http://www.w3.org/2000/svg') return 'svg';
  if (namespaceURI === 'http://www.w3.org/1998/Math/MathML') return 'mathml';
  return undefined;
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
  const appContext =
    options?.vAppContext ?? createApp({ render: () => null })._context;
  installRootErrorHandler(appContext);
  root.appContext = appContext;
  const namespace = resolveRootNamespace(container);
  if (options?.isHydrate && !isDocumentContainer) {
    // Capture the server markup before Vue starts patching so client mismatch
    // diagnostics can report what was actually rendered on the server.
    const serverSnapshot = container
      ? captureHydrationSnapshot(container as Node)
      : null;
    const serverTextLayouts = new Map<Element, ServerTextLayoutEntry[]>();
    if (container && (container as Node).nodeType === 1) {
      captureServerTextLayouts(container as Element, serverTextLayouts);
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
    try {
      setIsHydratingEnabled(true);
      // Vue emits a generic dev warning when hydration patches mismatches.
      // React reports those through the structured diagnostics below, and
      // suppressHydrationWarning intentionally silences them altogether.
      const originalConsoleError = console.error;
      console.error = (...args: unknown[]) => {
        if (
          args.length === 1 &&
          args[0] === 'Hydration completed but contains mismatches.'
        ) {
          return;
        }
        originalConsoleError.apply(console, args as any);
      };
      let hydrateResult: any;
      try {
        hydrateResult = vHydrate(root as any, container as any);
      } finally {
        console.error = originalConsoleError;
      }
      const finishHydration = () => {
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
      if (container) {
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
      options?.rootErrorOptions?.onRecoverableError?.(err, {
        componentStack: '',
      });
      (vRender as any)(root, container, namespace);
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
      if (documentElement && documentElement.parentNode === documentContainer) {
        documentContainer.removeChild(documentElement);
      }
    }
    return true;
  };
