import {
  isVNode,
  createVNode,
  createCommentVNode,
  Fragment as VFragment,
  Teleport,
  type VNodeProps,
} from 'vue';
import { reactStyleToVueStyle, reactStyleToVueStyleForSSR } from './style';
import { reactToVue } from './react-to-vue';
import { isRawSlots } from './utils/vue';
import {
  REACT_ACTIVITY_TYPE,
  REACT_LEGACY_HIDDEN_TYPE,
  REACT_MEMO_TYPE,
  REACT_PORTAL_TYPE,
  REACT_SUSPENSE_LIST_TYPE,
  REACT_VIEW_TRANSITION_TYPE,
  getIteratorFn,
} from './symbols';
import { isOn, processEventProp } from './event';
import { reactRefToVueRef } from './ref';
import { currentRenderingInstance, type RenderContext } from './render-context';
import { isReactClassComponent } from './utils/react';
import { shallowEqual } from './utils/shallow-equal';
import { Fragment, VuactFragment } from './fragment';
import { createAnchorlessFragment } from './anchorless-fragment';
import { syncComponentVNodeEl } from './component-el';
import { VuactActivity, VuactLegacyHidden } from './activity';
import { VuactViewTransition } from './view-transition';
import { VuactSuspenseList } from './suspense';
import {
  applyViewTransitionAttrs,
  attachVNodeSSRVTState,
  getActiveSSRVTState,
  getClearedHostSSRVTState,
  type SSRViewTransitionState,
} from './ssr-view-transition';
import getAttributeAlias from './get-attribute-alias';
import { REACT_VNODE_PROPS_PROTO, SLOT_PROP_PREFIX } from './constants';
import type {
  MaybeElements,
  MemoVNodeReuseEntry,
  VuactComponentTypeInner,
  VuactElement,
  VuactInternalInstance,
  VuactPortal,
} from './types';
import type { VuactConfig } from './config';
import { isThenable, resolveThenable } from './thenable';
import { readContext, isContext } from './context';
import {
  getActiveTreeContext,
  isHydratingIds,
  pushTreeContext,
  withTreeContext,
} from './id-context';
import {
  domComponentsRegistry,
  documentSingletonComponents,
} from './dom-components';

/**
 * react element 转为 vue vnode
 * 不行
 * 1. 造成浪费，可能 createElement 最初的 element 没有使用，比如被 clone 修改了
 * 2. vue vnode 不支持复用
 *
 * TODO renderContext config 逐层传递太麻烦
 */
export function elementToVNode(
  element: MaybeElements,
  renderContext?: RenderContext,
  config?: VuactConfig,
  ssrVTState?: SSRViewTransitionState
): any {
  const activeVTState = config?.isSSR
    ? (ssrVTState ?? getActiveSSRVTState())
    : undefined;
  if (__DEV__) {
    (globalThis as any).__VUACT_BENCH_RECORD__?.('elementToVNode.total');
  }

  if (typeof element === 'object' && element) {
    if (isVNode(element)) {
      // 允许包含 VNode，比如 vue 调 react 组件时直接传入了 vnode 没有经过 vNodeToElement 转换
      return element;
    }

    if (element._$vue_vnode) {
      // element 是由 vnode 转换过来的，且没被修改，直接返回原始 vnode
      const vnode = element._$vue_vnode;
      if (!(vnode as any).__vuactTreeContext) {
        (vnode as any).__vuactTreeContext = getActiveTreeContext();
      }
      return vnode;
    }

    if (Array.isArray(element)) {
      if (__DEV__) {
        (globalThis as any).__VUACT_BENCH_RECORD__?.('elementToVNode.array');
      }
      const baseContext = getActiveTreeContext();
      const totalChildren = element.length;
      const mapped = element
        .map((ele, index) =>
          withTreeContext(
            pushTreeContext(baseContext, totalChildren, index),
            () => elementToVNode(ele, renderContext, config, activeVTState)
          )
        )
        .filter(
          (child) => child != null && child !== '' && typeof child !== 'boolean'
        );
      return config?.isSSR ? insertSSRTextSeparators(mapped) : mapped;
    }

    const iteratorFn = getIteratorFn(element);
    if (iteratorFn) {
      if (__DEV__) {
        (globalThis as any).__VUACT_BENCH_RECORD__?.('elementToVNode.iterator');
      }
      const iterator = iteratorFn.call(element);
      let step;
      const values: any[] = [];
      while (!(step = iterator.next()).done) {
        values.push(step.value);
      }
      const baseContext = getActiveTreeContext();
      const totalChildren = values.length;
      const result = values
        .map((value, index) =>
          withTreeContext(
            pushTreeContext(baseContext, totalChildren, index),
            () => elementToVNode(value, renderContext, config, activeVTState)
          )
        )
        .filter(
          (child) => child != null && child !== '' && typeof child !== 'boolean'
        );
      return config?.isSSR ? insertSSRTextSeparators(result) : result;
    }

    if (isThenable(element)) {
      return elementToVNode(
        resolveThenable(element),
        renderContext,
        config,
        activeVTState
      );
    }

    if (isContext(element)) {
      return elementToVNode(
        readContext(element),
        renderContext,
        config,
        activeVTState
      );
    }

    if (typeof (element as any).$$typeof === 'undefined') {
      const keys = Object.keys(element);
      throw new Error(
        `Objects are not valid as a React child (found: object with keys {${keys.join(', ')}}). ` +
          'If you meant to render a collection of children, use an array instead.'
      );
    }

    const type = element.type;

    if (typeof type === 'string') {
      if (__DEV__) {
        (globalThis as any).__VUACT_BENCH_RECORD__?.('elementToVNode.native');
      }
      const domComponent = domComponentsRegistry[type];
      if (domComponent) {
        return vueComponentElementToVNode(
          element,
          domComponent,
          renderContext,
          config,
          activeVTState
        );
      }
      if (config?.documentRoot && documentSingletonComponents[type]) {
        const vnode = vueComponentElementToVNode(
          element,
          documentSingletonComponents[type],
          renderContext,
          config,
          activeVTState
        );
        vnode.props = {
          ...(vnode.props || {}),
          __vuactDocumentContainer: config.documentContainer,
          __vuactReactProps: element.props,
        };
        return vnode;
      }
      return nativeElementToVNode(
        element,
        renderContext,
        config,
        activeVTState
      );
    }

    if (type === Fragment) {
      return fragmentElementToVNode(
        element,
        renderContext,
        config,
        activeVTState
      );
    }

    if (type === REACT_ACTIVITY_TYPE) {
      return vueComponentElementToVNode(
        element,
        VuactActivity,
        renderContext,
        config,
        activeVTState
      );
    }

    if (type === REACT_LEGACY_HIDDEN_TYPE) {
      return vueComponentElementToVNode(
        element,
        VuactLegacyHidden,
        renderContext,
        config,
        activeVTState
      );
    }

    if (type === REACT_VIEW_TRANSITION_TYPE) {
      return vueComponentElementToVNode(
        element,
        VuactViewTransition,
        renderContext,
        config,
        activeVTState
      );
    }

    if (type === REACT_SUSPENSE_LIST_TYPE) {
      return vueComponentElementToVNode(
        element,
        VuactSuspenseList,
        renderContext,
        config,
        activeVTState
      );
    }

    if (element.$$typeof === REACT_PORTAL_TYPE) {
      // react portal
      return portalElementToVNode(
        element as VuactPortal,
        renderContext,
        config,
        activeVTState
      );
    }

    if (type == null) {
      throw new Error(
        'Element type is invalid: expected a string (for built-in ' +
          'components) or a class/function (for composite components) ' +
          `but got: ${type}`
      );
    }

    if ((type as VuactComponentTypeInner)._$origin_vue_component) {
      // vue component vueToReact 转换过来的
      const vnode = vueComponentElementToVNode(
        element,
        element.type,
        renderContext,
        config,
        activeVTState
      );
      if (
        (type as VuactComponentTypeInner)._$origin_vue_component
          ?.__vuactSuspense
      ) {
        (vnode as any).__vuactSuspense = true;
      }
      return vnode;
    }

    // react component
    // TODO 可能为 vue component 没有 to-react 处理，需要在 createElement 中报错
    if (__DEV__) {
      (globalThis as any).__VUACT_BENCH_RECORD__?.(
        'elementToVNode.reactComponent'
      );
    }
    return reactComponentElementToVNode(element, activeVTState, config);
  }

  if (typeof element === 'boolean') {
    // react boolean 会渲染为 ''
    return '';
  }
  // string | number | null | undefined 或其它非法的 element 类型交给 vue 处理
  return element;
}

function isReactElementLike(node: any): boolean {
  return (
    node != null &&
    typeof node === 'object' &&
    typeof node.type !== 'undefined' &&
    node.props != null &&
    typeof node.props === 'object' &&
    !isVNode(node)
  );
}

function isSSRTextChild(node: any): boolean {
  return (
    (typeof node === 'string' && node.length > 0) || typeof node === 'number'
  );
}

export function insertSSRTextSeparators(children: any): any {
  if (!Array.isArray(children)) {
    return children;
  }
  const out: any[] = [];
  let previousWasText = false;
  for (const child of children) {
    if (child == null || typeof child === 'boolean') {
      continue;
    }
    if (Array.isArray(child)) {
      const nested = insertSSRTextSeparators(child);
      let nestedPreviousWasText: boolean = previousWasText;
      for (const nestedChild of nested) {
        if (isSSRTextChild(nestedChild)) {
          if (nestedPreviousWasText) {
            out.push(createCommentVNode('__vuact_text_sep__'));
          }
          nestedPreviousWasText = true;
        } else if (nestedChild !== '') {
          nestedPreviousWasText = false;
        }
        out.push(nestedChild);
      }
      previousWasText = nestedPreviousWasText;
      continue;
    }
    if (isSSRTextChild(child)) {
      if (previousWasText) {
        out.push(createCommentVNode('__vuact_text_sep__'));
      }
      previousWasText = true;
      out.push(child);
      continue;
    }
    if (child === '') {
      continue;
    }
    previousWasText = false;
    out.push(child);
  }
  return out;
}

function getReactTextContent(node: any): string {
  if (node == null || typeof node === 'boolean') {
    return '';
  }
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(getReactTextContent).join('');
  }
  if (isReactElementLike(node)) {
    if (node.type === Fragment) {
      return getReactTextContent(node.props.children);
    }
    return getReactTextContent(node.props.children);
  }
  return '';
}

function cloneWithProps(element: any, props: Record<string, any>) {
  return {
    ...element,
    props,
  };
}

function applySelectValueToChildren(
  node: any,
  selectedValues: string[],
  controlled: boolean
): any {
  if (node == null || typeof node === 'boolean') {
    return node;
  }
  if (Array.isArray(node)) {
    return node.map((child) =>
      applySelectValueToChildren(child, selectedValues, controlled)
    );
  }
  if (!isReactElementLike(node)) {
    return node;
  }
  if (node.type === 'option') {
    const rawValue = node.props.value;
    const value =
      rawValue !== undefined && rawValue !== null
        ? String(rawValue)
        : getReactTextContent(node.props.children);
    const nextProps = { ...node.props };
    if (controlled) {
      delete nextProps.selected;
      if (selectedValues.includes(value)) {
        nextProps.selected = true;
      }
    }
    return cloneWithProps(node, nextProps);
  }
  if (node.type === 'optgroup' || node.type === Fragment) {
    const nextChildren = applySelectValueToChildren(
      node.props.children,
      selectedValues,
      controlled
    );
    if (nextChildren !== node.props.children) {
      return cloneWithProps(node, { ...node.props, children: nextChildren });
    }
  }
  return node;
}

const FORM_ACTION_JAVASCRIPT_URL =
  "javascript:throw new Error('" +
  'A React form was unexpectedly submitted. If you called form.submit() manually, ' +
  "consider using form.requestSubmit() instead. If you\'re trying to use " +
  'event.stopPropagation() in a submit event handler, consider also calling ' +
  'event.preventDefault().' +
  "')";

function getCustomFormActionFields(action: unknown, prefix = 'F'): any {
  if (
    typeof action === 'function' &&
    typeof (action as any).$$FORM_ACTION === 'function'
  ) {
    try {
      const fields = (action as any).$$FORM_ACTION(prefix);
      if (fields) {
        return fields;
      }
    } catch {
      // Fall through to replaying on the client.
    }
  }
  return null;
}

function buildFormActionHiddenInputs(data: any): any[] {
  const hiddenInputs: any[] = [];
  if (data && typeof data.forEach === 'function') {
    data.forEach((value: any, key: any) => {
      hiddenInputs.push(
        createVNode('input', {
          type: 'hidden',
          name: String(key),
          value: String(value),
        })
      );
    });
  }
  return hiddenInputs;
}

function nativeElementToVNode(
  element: VuactElement,
  renderContext?: RenderContext,
  config?: VuactConfig,
  ssrVTState?: SSRViewTransitionState
) {
  const props = element.props;
  if (
    config?.isSSR &&
    element.type === 'iframe' &&
    typeof props.style === 'string'
  ) {
    throw new Error(
      'The `style` prop expects a mapping from style properties to values, not ' +
        "a string. For example, style={{marginRight: spacing + 'em'}} when using JSX."
    );
  }
  let vnodeProps: Record<string, any> = element._$vnode_props;
  let children: any;
  let hasChildrenSource = 'children' in props;
  let childrenSource = props.children;

  if (!vnodeProps) {
    if (config && !config.transformVNodeProps) {
      vnodeProps = Object.create(REACT_VNODE_PROPS_PROTO);
      for (const key in props) {
        const prop = props[key];
        switch (key) {
          case 'children':
          case 'ref':
          case 'suppressHydrationWarning':
          case 'suppressContentEditableWarning':
            break;
          case 'dangerouslySetInnerHTML':
            // dangerouslySetInnerHTML 必须在这里处理，因为 innerHTML 清除是在 patchElement 处理的
            if (prop) {
              vnodeProps.innerHTML = prop.__html;
            }
            break;
          default:
            if (config?.isSSR && isOn(key)) {
              break;
            }
            vnodeProps[key] = prop;
        }
      }
    } else {
      vnodeProps = {};
      for (const key in props) {
        const prop = props[key];
        switch (key) {
          case 'children':
          case 'ref':
          case 'suppressHydrationWarning':
          case 'suppressContentEditableWarning':
            break;
          case 'className':
            vnodeProps.class = prop;
            break;
          case 'style':
            {
              const style = config?.isSSR
                ? reactStyleToVueStyleForSSR(prop)
                : reactStyleToVueStyle(prop);
              if (style != null) vnodeProps.style = style;
            }
            break;
          case 'dangerouslySetInnerHTML':
            if (prop) {
              // vue 3.5 的 SSR 只接受字符串 innerHTML（3.6 才 String() 化），
              // React 的 number / boolean / 带 toString 的对象都要能渲染出来
              vnodeProps.innerHTML =
                config?.isSSR && prop.__html != null
                  ? String(prop.__html)
                  : prop.__html;
            }
            break;
          default:
            if (isOn(key)) {
              if (config?.isSSR) {
                break;
              }
              processEventProp(key, prop, vnodeProps, element.type as string);
            } else {
              vnodeProps[getAttributeAlias(key)] =
                config?.isSSR && typeof prop === 'bigint' ? String(prop) : prop;
            }
        }
      }
    }

    if (element.key != null) {
      vnodeProps.key = element.key;
    }
    element._$vnode_props = vnodeProps;
  }

  if (
    __DEV__ &&
    config?.validateHostElement &&
    (element.type === 'script' ||
      element.type === 'noscript' ||
      element.type === 'template')
  ) {
    const validateHostElement = config.validateHostElement;
    const validateVNode = (vnode: any) => {
      const el = vnode?.el;
      if (el && el.nodeType === 1) {
        validateHostElement(element.type as string, props, el);
      }
    };
    const baseVNodeProps = vnodeProps;
    vnodeProps = Object.create(Object.getPrototypeOf(baseVNodeProps));
    Object.assign(vnodeProps, baseVNodeProps, {
      onVnodeMounted: validateVNode,
      onVnodeUpdated: validateVNode,
    });
  }

  let inputFollowingHiddenInputs: any[] | null = null;
  let buttonLeadingHiddenInputs: any[] | null = null;
  if (
    typeof element.type === 'string' &&
    (element.type === 'input' || element.type === 'button') &&
    typeof props.formAction === 'function'
  ) {
    const customFields = getCustomFormActionFields(props.formAction);
    if (customFields) {
      const hiddenInputs = buildFormActionHiddenInputs(customFields.data);
      if (element.type === 'input') {
        inputFollowingHiddenInputs = hiddenInputs;
      } else {
        buttonLeadingHiddenInputs = hiddenInputs;
      }
      if (config?.isSSR) {
        vnodeProps = { ...vnodeProps };
        if (customFields.name != null) {
          vnodeProps.name = customFields.name;
        }
        vnodeProps.formAction = customFields.action || '';
        if (customFields.encType != null) {
          vnodeProps.formEncType = customFields.encType;
        }
        if (customFields.method != null) {
          vnodeProps.formMethod = customFields.method;
        }
        if (customFields.target != null) {
          vnodeProps.formTarget = customFields.target;
        }
      }
    } else if (config?.isSSR) {
      vnodeProps = { ...vnodeProps };
      delete vnodeProps.name;
      delete vnodeProps.formEncType;
      delete vnodeProps.formMethod;
      delete vnodeProps.formTarget;
      vnodeProps.formAction = FORM_ACTION_JAVASCRIPT_URL;
    }
  }

  // React SSR form semantics: select value/defaultValue controls option
  // selection and is not emitted as an attribute; defaultValue/defaultChecked
  // are mapped to initial value/checked attributes.
  if (config?.isSSR && typeof element.type === 'string') {
    const tag = element.type;
    if (tag === 'select') {
      const hasControlled =
        props.value !== undefined || 'defaultValue' in props;
      if (hasControlled) {
        vnodeProps = { ...vnodeProps };
        delete vnodeProps.value;
        delete vnodeProps.defaultValue;
      }
      const selectedValue =
        props.value !== undefined ? props.value : props.defaultValue;
      if (selectedValue !== undefined && selectedValue !== null) {
        const selectedValues = (
          Array.isArray(selectedValue) ? selectedValue : [selectedValue]
        ).map((value) => String(value));
        childrenSource = applySelectValueToChildren(
          childrenSource,
          selectedValues,
          true
        );
        hasChildrenSource = true;
      }
    } else if (tag === 'textarea') {
      const textValue =
        props.value !== undefined ? props.value : props.defaultValue;
      if (textValue !== undefined || 'defaultValue' in props) {
        vnodeProps = { ...vnodeProps };
        delete vnodeProps.value;
        delete vnodeProps.defaultValue;
        if (textValue != null) {
          childrenSource = String(textValue);
          hasChildrenSource = true;
        }
      }
    } else if (tag === 'input') {
      if ('defaultValue' in props || 'defaultChecked' in props) {
        vnodeProps = { ...vnodeProps };
        if (props.value == null && props.defaultValue != null) {
          // bigint 在 vue 3.5 的 SSR 属性序列化里会被丢掉，先转字符串
          vnodeProps.value =
            typeof props.defaultValue === 'bigint'
              ? String(props.defaultValue)
              : props.defaultValue;
        }
        if (props.checked == null && props.defaultChecked != null) {
          vnodeProps.checked = props.defaultChecked;
        }
        delete vnodeProps.defaultValue;
        delete vnodeProps.defaultChecked;
      }
    }
  }

  if (config?.isSSR && ssrVTState && ssrVTState.viewTransition !== null) {
    const vtAttrs: Record<string, any> = {};
    applyViewTransitionAttrs(vtAttrs, ssrVTState.viewTransition);
    vnodeProps = { ...vnodeProps, ...vtAttrs };
  }
  const childVTState =
    config?.isSSR && ssrVTState
      ? getClearedHostSSRVTState(ssrVTState)
      : undefined;

  if (hasChildrenSource) {
    // 子节点属于「当前元素」这个容器，容器身份取它自己的 tree context
    children = withMemoReuseScope(captureMemoReuseScope(), () =>
      elementToVNode(childrenSource, renderContext, config, childVTState)
    );
    if (isVNode(children)) {
      children = [children];
    }
  } else if (element._$origin_vue_vnode) {
    // element 是由 vnode-to-element 转过来的，且 children 没有被覆盖，使用原始 vnode 的 children
    children = element._$origin_vue_vnode.children;
  }

  if (buttonLeadingHiddenInputs && buttonLeadingHiddenInputs.length > 0) {
    const leading = buttonLeadingHiddenInputs;
    const existing = Array.isArray(children)
      ? children
      : children == null
        ? []
        : [children];
    children = [...leading, ...existing];
  }

  const ref = element.ref
    ? reactRefToVueRef(element.ref, renderContext)
    : undefined;

  const vnode = _createVNode(element.type, vnodeProps, children, ref);
  Object.defineProperty(vnode, '__vuactReactProps', {
    value: props,
    configurable: true,
  });
  if (inputFollowingHiddenInputs && inputFollowingHiddenInputs.length > 0) {
    return [vnode, ...inputFollowingHiddenInputs];
  }
  return vnode;
}

function fragmentElementToVNode(
  element: VuactElement,
  renderContext?: RenderContext,
  config?: VuactConfig,
  ssrVTState?: SSRViewTransitionState
) {
  const props: Record<string, any> = {};
  if (element.key != null) {
    props.key = element.key;
  }
  let children: any;
  const elementProps = element.props;
  if (elementProps.children != null) {
    children = withMemoReuseScope(captureMemoReuseScope(), () =>
      elementToVNode(elementProps.children, renderContext, config, ssrVTState)
    );
    if (!Array.isArray(children)) {
      children = [children];
    }
  }

  if (element.ref) {
    props.fragmentRef = element.ref;
    if (config?.createFragmentInstance) {
      props.createFragmentInstance = config.createFragmentInstance;
    }
    const slotChildren = children ?? [];
    return createVNode(VuactFragment, props, {
      default: () => slotChildren,
    });
  }

  if (!config?.isSSR) {
    if (Object.keys(props).length === 0) {
      return createAnchorlessFragment(children);
    }
    if (Object.keys(props).length === 1 && props.key != null) {
      return createAnchorlessFragment(children, element.key);
    }
  }
  if (Object.keys(props).length === 0) {
    return createVNode(VFragment, null, children);
  }
  return createVNode(VFragment, props as VNodeProps, children);
}

function portalElementToVNode(
  element: VuactPortal,
  renderContext?: RenderContext,
  config?: VuactConfig,
  ssrVTState?: SSRViewTransitionState
) {
  if (config?.isSSR) {
    throw new Error(
      'Portals are not currently supported by the server renderer. ' +
        'Render them conditionally so that they only appear on the client render.'
    );
  }
  const children = withMemoReuseScope(captureMemoReuseScope(), () =>
    elementToVNode(element.children, renderContext, config, ssrVTState)
  );
  return createVNode(
    Teleport,
    {
      key: element.key as any,
      to: element.containerInfo,
    },
    isVNode(children) ? [children] : children
  );
}

function reactPropToSlot(
  prop: any,
  renderContext?: RenderContext,
  config?: VuactConfig
) {
  const treeContext = getActiveTreeContext();
  // slot 内容是延迟求值的，容器身份要跟 tree context 一起快照，求值期间恢复
  const scope = captureMemoReuseScope();
  if (typeof prop === 'function') {
    return (...args: any[]) => {
      return withTreeContext(treeContext, () =>
        withMemoReuseScope(scope, () =>
          elementToVNode(prop(...args), renderContext, config)
        )
      );
    };
  }
  const vnode = withTreeContext(treeContext, () =>
    withMemoReuseScope(scope, () => elementToVNode(prop, renderContext, config))
  );
  return () => vnode;
}

function elementToSlot(
  element: MaybeElements,
  renderContext?: RenderContext,
  config?: VuactConfig
) {
  const treeContext = getActiveTreeContext();
  const scope = captureMemoReuseScope();
  return () => {
    return withTreeContext(treeContext, () =>
      withMemoReuseScope(scope, () =>
        elementToVNode(element, renderContext, config)
      )
    );
  };
}

function vueComponentElementToVNode(
  element: VuactElement,
  type: any,
  renderContext?: RenderContext,
  config?: VuactConfig,
  ssrVTState?: SSRViewTransitionState
) {
  const props = element.props;
  // React element props 视为不可变：这里每次转换都重建 vnodeProps，
  // 不在原 props / 已缓存 vnode 上原地修改，避免跨渲染的缓存失效问题。
  const vnodeProps: Record<string, any> = {};
  if (element.key != null) {
    vnodeProps.key = element.key;
  }
  let slots: any;
  for (const key in props) {
    const prop = props[key];
    switch (key) {
      case 'children':
        if (slots == null) {
          slots = {};
        }
        if (typeof prop === 'function') {
          // function as children
          slots.default = reactPropToSlot(prop, renderContext, config);
        } else {
          slots.default = elementToSlot(prop, renderContext, config);
        }
        break;
      case 'className':
        vnodeProps.class = prop;
        break;
      case 'style':
        vnodeProps.style = config?.isSSR
          ? reactStyleToVueStyleForSSR(prop)
          : reactStyleToVueStyle(prop);
        break;
      case 'dangerouslySetInnerHTML':
        if (prop) {
          vnodeProps.innerHTML =
            config?.isSSR && prop.__html != null
              ? String(prop.__html)
              : prop.__html;
        }
        break;
      default:
        if (key.startsWith(SLOT_PROP_PREFIX)) {
          if (slots == null) {
            slots = {};
          }
          const slotName = key.slice(SLOT_PROP_PREFIX.length);
          slots[slotName] = reactPropToSlot(prop);
        } else {
          vnodeProps[key] = prop;
        }
        break;
    }
  }

  if (element.ref) {
    vnodeProps.ref = reactRefToVueRef(element.ref, renderContext);
  }

  if (element._$origin_vue_vnode) {
    // element 是有 vnode-to-element 转过来的，将原有 slots 中未被覆盖的部分添加到 slots 中
    const vnodeChildren: any = element._$origin_vue_vnode.children;
    if (slots == null) {
      slots = vnodeChildren;
    } else if (isRawSlots(vnodeChildren)) {
      for (const key in vnodeChildren) {
        const slot = vnodeChildren[key];
        if (typeof slot === 'function' && !(key in slots)) {
          slots[key] = slot;
        }
      }
    } else if (!('default' in slots)) {
      slots.default = () => vnodeChildren;
    }
  }

  const vnode = createVNode(type, vnodeProps, slots);
  (vnode as any).__vuactTreeContext = getActiveTreeContext();
  Object.defineProperty(vnode, '__vuactReactProps', {
    value: props,
    configurable: true,
  });
  if (config?.isSSR) {
    attachVNodeSSRVTState(vnode, ssrVTState);
  }
  return vnode.shapeFlag & 6 ? syncComponentVNodeEl(vnode) : vnode;
}

function reactComponentElementToVNode(
  element: any,
  ssrVTState?: SSRViewTransitionState,
  config?: VuactConfig
) {
  if (__DEV__) {
    (globalThis as any).__VUACT_BENCH_RECORD__?.(
      'reactComponentElementToVNode.calls'
    );
    if (element.key != null) {
      (globalThis as any).__VUACT_BENCH_RECORD__?.(
        'reactComponentElementToVNode.withKey'
      );
    }
  }
  const parent = getMemoReuseParent(config);
  if (parent) {
    const reusedVNode = lookupMemoReuseVNode(element, parent);
    if (reusedVNode) {
      if (__DEV__) {
        (globalThis as any).__VUACT_BENCH_RECORD__?.('memo.reuse.hit');
      }
      // 命中复用就不会走到下面的「消费比较基准」分支，这里显式清空，
      // 免得把上一轮的基准留给下一个元素
      memoReuseBase = undefined;
      return reusedVNode;
    }
  }
  const treeContext = getActiveTreeContext();
  const vnode = createVNode(
    reactToVue(element.type),
    element.key != null
      ? {
          $element: element,
          key: element.key,
        }
      : { $element: element }
  );
  (vnode as any).__vuactTreeContext = treeContext;
  if (ssrVTState !== undefined) {
    attachVNodeSSRVTState(vnode, ssrVTState);
  }
  if (parent) {
    const comparedBase = memoReuseBase;
    if (comparedBase !== undefined) {
      // 转换层已经用这一对 element 比较过且结论是不相等，wrapper 里不必再比一次
      (vnode as any).__vuactMemoPreChecked = comparedBase;
    }
    memoReuseBase = undefined;
    recordMemoReuseEntry(element, vnode, parent);
  }
  return syncComponentVNodeEl(vnode);
}

/**
 * `lookupMemoReuseVNode` 的输出：命中了缓存条目但 props 不相等时的「上一轮
 * element」。调用方读完立刻清空，不做跨调用持有。
 */
let memoReuseBase: VuactElement | undefined;

/**
 * 当前正在转换子节点的「容器」身份：容器的 tree context（它是谁的子节点、
 * 在同级里排第几）。缓存按「容器 + key」命中，而不是整棵树的绝对位置：
 * - 同一个容器内 keyed 重排 / 中间插入删除时下标会变，但仍应复用（由 Vue 的
 *   keyed patch 负责 move）；
 * - 换了容器（两个兄弟容器互换子节点、父级根类型切换）时容器身份不同，不能
 *   复用，否则同一个 vnode 对象会被 patch 到两个位置。
 */
type MemoReuseScope = {
  id: number;
  overflow: string;
  /**
   * 捕获时的渲染实例。`reactPropToSlot` 这类延迟求值的闭包只快照了容器身份，
   * 如果它被 Vue 组件在自己的 render 里展开，此时 `currentRenderingInstance`
   * 已经换人（或者已经被清空），缓存会挂到别的实例上。归属对不上时一律不复用。
   */
  owner: VuactInternalInstance | undefined;
};

let memoReuseContainer: MemoReuseScope | undefined;

function captureMemoReuseScope(): MemoReuseScope {
  const context = getActiveTreeContext();
  return {
    id: context.id,
    overflow: context.overflow,
    owner: currentRenderingInstance,
  };
}

function withMemoReuseScope<T>(
  scope: MemoReuseScope | undefined,
  fn: () => T
): T {
  const previous = memoReuseContainer;
  memoReuseContainer = scope;
  try {
    return fn();
  } finally {
    memoReuseContainer = previous;
  }
}

/**
 * 是否维护 memo vnode 复用缓存。查缓存和每轮轮换都用这一个判定，避免两边
 * 条件漂移（只在轮换侧判断会让 SSR / hydration 下白轮换一次空缓存）。
 *
 * vnode 上的 `__vuactTreeContext` 与渲染位置绑定，复用会让 useId 的树上下文
 * 停留在旧位置，所以 SSR / hydration 阶段整体关闭；client 模式 id 来自全局
 * 计数器，不受影响。
 */
export function shouldTrackMemoReuse(config: VuactConfig | undefined): boolean {
  return (
    config?.memoVNodeReuse === 'shallow' && !config.isSSR && !isHydratingIds()
  );
}

/**
 * 当前是否满足复用条件，满足时返回缓存所属的父内部实例。
 *
 * 刻意保守：覆盖 `memo(Comp)`（含自定义 compare，比较谓词与 memo 自身一致）
 * 但不覆盖 `memo.ts` 的 nested 包装，且要求节点有 key；SSR / hydration 阶段整体关闭。
 */
function getMemoReuseParent(
  config: VuactConfig | undefined
): VuactInternalInstance | undefined {
  return shouldTrackMemoReuse(config) ? currentRenderingInstance : undefined;
}

function canReuseMemoVNode(element: any): boolean {
  const type = element.type;
  if (!type || type.$$typeof !== REACT_MEMO_TYPE) {
    return false;
  }
  const inner = type.type;
  // 与 memo.ts 的 nested 分支保持同一套判定：memo 包 class、自带
  // shouldComponentUpdate、带 defaultProps 的组件都会被包一层
  // createBaseElementWithDefaultProps，走那条路径时 element 与 props 的对应
  // 关系不由这里保证，统一不复用
  if (
    inner == null ||
    isReactClassComponent(inner) ||
    inner.prototype?.shouldComponentUpdate != null ||
    inner.defaultProps != null
  ) {
    return false;
  }
  return true;
}

function lookupMemoReuseVNode(
  element: any,
  parent: VuactInternalInstance
): any {
  const prev = parent.memoVNodeReusePrev;
  if (!prev || element.key == null || !canReuseMemoVNode(element)) {
    return undefined;
  }
  const container = memoReuseContainer;
  if (!container || container.owner !== parent) {
    // 不在任何容器里转换（比如组件自己返回的根节点、slot 之外的地方）时
    // 没有可靠的位置信息，直接不复用；容器是上一轮捕获、却在别的渲染实例里
    // 求值（延迟 slot 被 Vue 组件展开）时缓存归属不可信，同样不复用
    return undefined;
  }
  const type = element.type;
  const entry = prev.get(type)?.get(element.key);
  if (!entry || entry.element.ref !== element.ref) {
    return undefined;
  }
  // 容器必须没变：key 相同的节点换个容器时，旧 vnode 已经挂在别处，复用会让
  // 同一个 vnode 对象被 patch 到两个位置
  if (
    entry.containerId !== container.id ||
    entry.containerOverflow !== container.overflow
  ) {
    return undefined;
  }
  // 同一轮里出现重复 key 时不复用，避免同一个 vnode 对象被挂到两个位置
  if (parent.memoVNodeReuseCur?.get(type)?.has(element.key)) {
    return undefined;
  }
  let same: boolean;
  try {
    // 带自定义 compare 时以它为准，判定口径与 memo.ts 里的
    // shouldComponentUpdate 逐字对齐：先看 ref（上面已判等），再用
    // `compare ? compare(prev, next) : shallowEqual(...)` 的结果取真值。
    //
    // 语义差异：compare 现在提前到父组件转换阶段调用，每轮父渲染一次；
    // 不开复用时的路径只在子组件真正更新时才调用（props 浅相等时 Vue 根本
    // 不会更新子组件，compare 不会被调用）。React 也是在父级 reconciler 里
    // 调用 compare，所以这里反而更贴近 React；但 compare 必须是纯函数。
    const compare = type.compare;
    same = compare
      ? !!compare(entry.element.props, element.props)
      : shallowEqual(entry.element.props, element.props);
  } catch {
    // 比较抛错时放弃复用，让原路径重新比较并抛出，保持错误归因不变
    return undefined;
  }
  if (!same) {
    // 挂上「已经比过、结论是不相等」的基准，供 wrapper 的 beforeUpdate 采信。
    // 经 slot 延迟求值的子树（Activity / Suspense 包裹）里这个基准可能来不及
    // 被消费，链首仍是链首 element，最坏退化成逐轮比较，不会做出错误决策。
    memoReuseBase = entry.element;
    return undefined;
  }
  putMemoReuseEntry(parent, type, element.key, entry);
  return entry.vnode;
}

function recordMemoReuseEntry(
  element: any,
  vnode: any,
  parent: VuactInternalInstance
) {
  const container = memoReuseContainer;
  if (
    element.key == null ||
    !container ||
    container.owner !== parent ||
    !canReuseMemoVNode(element)
  ) {
    return;
  }
  putMemoReuseEntry(parent, element.type, element.key, {
    element,
    vnode,
    containerId: container.id,
    containerOverflow: container.overflow,
  });
}

function putMemoReuseEntry(
  parent: VuactInternalInstance,
  type: any,
  key: any,
  entry: MemoVNodeReuseEntry
) {
  let cur = parent.memoVNodeReuseCur;
  if (!cur) {
    cur = parent.memoVNodeReuseCur = new Map();
  }
  let bucket = cur.get(type);
  if (!bucket) {
    bucket = new Map();
    cur.set(type, bucket);
  }
  bucket.set(key, entry);
}

function _createVNode(type: any, props: any, children: any, ref: any) {
  const vnode = createVNode(type, props, children);
  // 目前看 props.ref 没有用，直接设置到 vnode.ref 上(@private 内部 api 可能有兼容性问题)
  if (ref) {
    vnode.ref = {
      i: (vnode as any).ctx,
      r: ref,
      f: false,
    };
  }
  // 标记其是从 element 转过来的
  // Object.defineProperty(vnode, '_$vuact', {
  //   enumerable: false,
  //   value: true,
  // });
  return vnode;
}
