import {
  render as vRender,
  hydrate as vHydrate,
  setIsHydratingEnabled,
  createVNode,
  getCurrentInstance,
} from 'vue';
import { reactToVue, useConfigProvider, type VuactConfig } from 'vuact';
import type { Container, Renderer } from 'react-dom';
import type ReactDOM from 'react-dom';

let globalIdPrefix = 0;

export function setupIdPrefix(prefix?: string) {
  const ids = (getCurrentInstance() as any).ids;
  ids[0] = `${prefix ? prefix + '_' : ''}${globalIdPrefix++}_${ids[0]}`;
}

export function VuactRootComponent(props: { children?: any }) {
  return props.children;
}

const VuactSyncRoot = reactToVue(VuactRootComponent, {
  useConfig: () => {
    setupIdPrefix();
    return useConfigProvider((getCurrentInstance()!.props as any).config);
  },
});

VuactSyncRoot.props = {
  config: Object,
};

export function createRootNode(element: any, config?: VuactConfig) {
  return createVNode(VuactSyncRoot, { children: element, config });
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
  }
) {
  const root = createRootNode(element, {
    asyncMode: false,
    ...options?.config,
  });
  const namespace = resolveRootNamespace(container);
  // TODO vue app 处理
  if (options?.isHydrate) {
    // vue 3.6 直接调用 hydrate 前需要显式开启 hydration（createSSRApp 内部会设置）
    setIsHydratingEnabled(true);
    vHydrate(root as any, container as any);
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
