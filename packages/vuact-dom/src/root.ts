import { createVNode, nextTick, render as vRender, type AppContext } from 'vue';
import type {
  Container,
  RootOptions,
  Root,
  HydrationOptions,
} from 'react-dom/client';
import type ReactDOMClient from 'react-dom/client';
import {
  deferInTransition,
  isInTransition,
  markViewTransitionUpdate,
  markTransitionUpdate,
  reactToVue,
  useConfigProvider,
  Suspense,
  createElement,
  type VuactConfig,
  type VuactComponentInternalInstance,
} from 'vuact';
import { createDOMFragmentInstance } from './fragment-instance';
import {
  clearDocumentSingletonInitialContent,
  resetDocumentSingletonState,
} from './components/document-singletons';
import {
  checkDocumentResourceSuspense,
  warnHoistableNativeElement,
} from './components/document-metadata';
import {
  captureHydrationSnapshot,
  captureVNodeHydrationArtifacts,
  reportHydrationMismatches,
  isHydrationDiagnosticsEnabled,
} from './hydration-diagnostics';
import {
  _render,
  getRootAppContext,
  resolveRootNamespace,
  setupIdPrefix,
  unmountComponentAtNode,
  installRootErrorHandler,
  type VuactRootErrorOptions,
} from './render';

export type RootOptionsWithVuact = RootOptions & {
  config?: VuactConfig;
  vAppContext?: AppContext;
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
};

function isValidRootContainer(node: any): boolean {
  return !!(
    node &&
    (node.nodeType === 1 || node.nodeType === 9 || node.nodeType === 11)
  );
}

function assertValidRootContainer(container: any): void {
  if (!isValidRootContainer(container)) {
    throw new Error('Target container is not a DOM element.');
  }
}

export function createRoot(
  container: Container,
  options: RootOptionsWithVuact = {}
): Root {
  assertValidRootContainer(container);
  const {
    config: rawConfig,
    identifierPrefix,
    vAppContext,
    ...errorOptions
  } = options;
  const rootErrorOptions: VuactRootErrorOptions = {
    onCaughtError: errorOptions.onCaughtError,
    onUncaughtError: errorOptions.onUncaughtError,
    onRecoverableError: errorOptions.onRecoverableError,
  };

  let element: any;
  let isUnmounted = false;

  function VuactRootComponent() {
    return createElement(Suspense, {
      noFallback: true,
      children: element,
    } as any);
  }

  const isDocumentContainer = container.nodeType === 9;
  const containerDocument = isDocumentContainer
    ? (container as unknown as Document)
    : null;
  const ownerDocument = containerDocument ?? (container as Node).ownerDocument;
  const isDocumentElementContainer =
    container.nodeType === 1 && container === ownerDocument?.documentElement;
  const isDocumentHeadContainer =
    container.nodeType === 1 && container === ownerDocument?.head;
  const isDocumentBodyContainer =
    container.nodeType === 1 && container === ownerDocument?.body;
  const isDocumentRootContainer =
    isDocumentContainer ||
    isDocumentElementContainer ||
    isDocumentHeadContainer ||
    isDocumentBodyContainer;

  let renderContainer: any = container;
  if (isDocumentContainer) {
    renderContainer = containerDocument!.createElement('div');
    (renderContainer as any).__vuactDocumentContainer = container;
  }
  if (isDocumentRootContainer && ownerDocument) {
    resetDocumentSingletonState(ownerDocument);
    if (isDocumentHeadContainer) {
      clearDocumentSingletonInitialContent(ownerDocument, 'head');
    } else if (isDocumentBodyContainer) {
      clearDocumentSingletonInitialContent(ownerDocument, 'body');
    }
  }

  let vuactConfig: VuactConfig = {
    asyncMode: true,
    createFragmentInstance: createDOMFragmentInstance,
    checkSuspenseResource: (vnode) =>
      checkDocumentResourceSuspense(vnode, vuactConfig),
    validateHostElement: warnHoistableNativeElement,
    ...rawConfig,
    ...(isDocumentRootContainer && ownerDocument
      ? {
          documentRoot: true,
          documentContainer: ownerDocument,
        }
      : null),
  };

  const VuactAsyncRoot = reactToVue(VuactRootComponent, {
    useConfig: () => {
      setupIdPrefix(identifierPrefix);
      return useConfigProvider(vuactConfig);
    },
  });

  const rootVNode = createVNode(VuactAsyncRoot);
  const appContext = getRootAppContext(vAppContext);
  installRootErrorHandler(appContext, rootErrorOptions);
  rootVNode.appContext = appContext;
  (rootVNode as any).__vuactRootOptions = rootErrorOptions;
  const namespace = resolveRootNamespace(container);

  return {
    render: (children) => {
      if (isUnmounted) {
        throw new Error('Cannot update an unmounted root.');
      }
      if (!rootVNode.component) {
        if (isDocumentContainer) {
          (vRender as any)(rootVNode, renderContainer, namespace);
        } else {
          if (!isDocumentRootContainer && !(container as any)._vnode) {
            (container as any).innerHTML = '';
          }
          // Vue supports a root namespace argument at runtime, but does not
          // expose it in the public render type.
          (vRender as any)(rootVNode, container, namespace);
        }
        (rootVNode.component as any).__vuactRootOptions = rootErrorOptions;
      }
      const hadRenderedElement = element !== undefined;
      element = children;
      const inTransition = isInTransition();
      deferInTransition(() => {
        if (inTransition && rootVNode.component) {
          markViewTransitionUpdate(rootVNode.component);
          if (hadRenderedElement) {
            markTransitionUpdate(rootVNode.component);
          }
        }
        (
          rootVNode.component as VuactComponentInternalInstance
        )._$vuactInternalInstance!.enqueueUpdate();
      });
    },
    unmount: () => {
      if (isUnmounted) {
        return;
      }
      if (
        !isDocumentContainer &&
        element !== undefined &&
        (container as any).nodeType === 1
      ) {
        const topNode = findRootTopNode(rootVNode);
        if (
          topNode &&
          topNode.parentNode !== container &&
          topNode.parentNode !== (renderContainer as any)
        ) {
          throw new Error(
            'The node to be removed is not a child of this node.'
          );
        }
      }
      isUnmounted = true;
      if (isDocumentContainer) {
        (vRender as any)(null, renderContainer);
        // Symmetric cleanup with unmountComponentAtNode: release the document
        // singleton managers and drop the detached render container reference.
        resetDocumentSingletonState(containerDocument!);
        (containerDocument as any).__vuactDocumentRenderContainer = undefined;
        const documentElement = containerDocument!.documentElement;
        if (documentElement) {
          if ((containerDocument as any).__vuactDocumentElementOwned) {
            if (documentElement.parentNode === containerDocument) {
              containerDocument!.removeChild(documentElement);
            }
          }
        }
      } else {
        unmountComponentAtNode(container);
      }
    },
    _internalRoot: {
      containerInfo: container,
    },
    __vuactRootVNode: rootVNode,
  } as Root & { _internalRoot: any };
}

function findRootTopNode(rootVNode: any): Node | null {
  let vnode: any = rootVNode?.component?.subTree;
  const visited = new Set<any>();
  while (vnode && !visited.has(vnode)) {
    visited.add(vnode);
    const el = vnode.el;
    if (el && el.nodeType) {
      return el as Node;
    }
    vnode = vnode.component?.subTree;
  }
  return null;
}

export function hydrateRoot(
  container: Element | Document,
  initialChildren: React.ReactNode,
  options?: HydrationOptions & {
    config?: VuactConfig;
    vAppContext?: AppContext;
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
): Root {
  assertValidRootContainer(container);
  if (container.nodeType === 9) {
    // Document roots follow the client root controller so updates and unmount
    // reuse the same Vue root; hydration mismatch reporting is layered on the
    // root error options.
    const documentContainer = container as unknown as Document;
    const serverRootNode =
      documentContainer.documentElement ?? (documentContainer as Node);
    const root = createRoot(container as any, options as RootOptionsWithVuact);
    root.render(initialChildren);
    // Hydration mismatch diagnostics default to NODE_ENV === 'development'
    // (overridable via VUACT_HYDRATION_DIAGNOSTICS / VUACT_DISABLE_HYDRATION_
    // DIAGNOSTICS); when off, the whole snapshot/diff path below is skipped.
    // Wait for the committed update (nextTick resolves after the Vue flush)
    // before capturing the client vnode artifacts so the DOM reflects the
    // committed tree deterministically.
    if (isHydrationDiagnosticsEnabled()) {
      const serverSnapshot = captureHydrationSnapshot(serverRootNode);
      void nextTick(() => {
        const artifacts = captureVNodeHydrationArtifacts(
          (root as any).__vuactRootVNode
        );
        reportHydrationMismatches(
          serverSnapshot,
          documentContainer.documentElement ?? (documentContainer as Node),
          options
            ? {
                onCaughtError: options.onCaughtError,
                onUncaughtError: options.onUncaughtError,
                onRecoverableError: options.onRecoverableError,
              }
            : undefined,
          artifacts.snapshots,
          true,
          artifacts.display
        );
      });
    }
    return root;
  }
  const rootOptions = options as RootOptionsWithVuact | undefined;
  const rootErrorOptions: VuactRootErrorOptions = {
    onCaughtError: rootOptions?.onCaughtError,
    onUncaughtError: rootOptions?.onUncaughtError,
    onRecoverableError: rootOptions?.onRecoverableError,
  };
  let firstRender = true;
  const root: Root = {
    render: (children) => {
      _render(children as any, container, undefined, {
        isHydrate: firstRender,
        config: rootOptions?.config,
        identifierPrefix: rootOptions?.identifierPrefix,
        vAppContext: rootOptions?.vAppContext,
        rootErrorOptions,
      });
      firstRender = false;
    },
    unmount: () => {
      unmountComponentAtNode(container as any);
    },
  };
  root.render(initialChildren);
  return root;
}
