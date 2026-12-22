import {
  createApp,
  createVNode,
  render as vRender,
  type AppContext,
} from 'vue';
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
  reactToVue,
  useConfigProvider,
  Suspense,
  createElement,
  type VuactConfig,
  type VuactComponentInternalInstance,
} from 'vuact';
import { createDOMFragmentInstance } from './fragment-instance';
import {
  _render,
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

export function createRoot(
  container: Container,
  options: RootOptionsWithVuact = {}
): Root {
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

  function VuactRootComponent() {
    return createElement(Suspense, {
      noFallback: true,
      children: element,
    } as any);
  }

  let vuactConfig: VuactConfig = {
    asyncMode: true,
    createFragmentInstance: createDOMFragmentInstance,
    ...rawConfig,
  };

  const VuactAsyncRoot = reactToVue(VuactRootComponent, {
    useConfig: () => {
      setupIdPrefix(identifierPrefix);
      return useConfigProvider(vuactConfig);
    },
  });

  const rootVNode = createVNode(VuactAsyncRoot);
  const appContext = vAppContext ?? createApp({ render: () => null })._context;
  installRootErrorHandler(appContext);
  rootVNode.appContext = appContext;
  (rootVNode as any).__vuactRootOptions = rootErrorOptions;
  const namespace = resolveRootNamespace(container);

  return {
    render: (children) => {
      if (!rootVNode.component) {
        if (!(container as any)._vnode) {
          (container as any).innerHTML = '';
        }
        // Vue supports a root namespace argument at runtime, but does not
        // expose it in the public render type.
        (vRender as any)(rootVNode, container, namespace);
        (rootVNode.component as any).__vuactRootOptions = rootErrorOptions;
      }
      element = children;
      const inTransition = isInTransition();
      deferInTransition(() => {
        if (inTransition && rootVNode.component) {
          markViewTransitionUpdate(rootVNode.component);
        }
        (
          rootVNode.component as VuactComponentInternalInstance
        )._$vuactInternalInstance!.enqueueUpdate();
      });
    },
    unmount: () => {
      unmountComponentAtNode(container);
    },
    _internalRoot: {
      containerInfo: container,
    },
  } as Root & { _internalRoot: any };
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
  const rootOptions = options as RootOptionsWithVuact | undefined;
  const rootErrorOptions: VuactRootErrorOptions = {
    onCaughtError: rootOptions?.onCaughtError,
    onUncaughtError: rootOptions?.onUncaughtError,
    onRecoverableError: rootOptions?.onRecoverableError,
  };
  let firstRender = true;
  return {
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
}
