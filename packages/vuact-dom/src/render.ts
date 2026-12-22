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
import { createDOMFragmentInstance } from './fragment-instance';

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
  const root = createRootNode(
    element,
    {
      asyncMode: false,
      createFragmentInstance: createDOMFragmentInstance,
      ...options?.config,
    },
    options?.identifierPrefix,
    options?.rootErrorOptions
  );
  const appContext =
    options?.vAppContext ?? createApp({ render: () => null })._context;
  installRootErrorHandler(appContext);
  root.appContext = appContext;
  const namespace = resolveRootNamespace(container);
  if (options?.isHydrate) {
    // vue 3.6 直接调用 hydrate 前需要显式开启 hydration（createSSRApp 内部会设置）
    try {
      setIsHydratingEnabled(true);
      vHydrate(root as any, container as any);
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
    if (container && !(container as any)._vnode) {
      (container as any).innerHTML = '';
    }
    (vRender as any)(root, container, namespace);
  }

  const vnode = root.component?.subTree;

  let instance: any = null;
  if (vnode) {
    if (vnode.component) {
      instance = vnode.component.exposed?.instance ?? null;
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
    if (!(container as any)?._vnode) {
      return false;
    }
    vRender(null, container as any);
    return true;
  };
