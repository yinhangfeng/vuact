import {
  Fragment as VFragment,
  Text as VText,
  Comment as VComment,
  isVNode,
  isProxy,
  type VNodeChild,
  type VNode,
} from 'vue';
import {
  createBaseElement,
  createBaseElementWithDefaultProps,
} from './element';
import { vueStyleToReactStyle } from './style';
import { vueToReact } from './vue-to-react';
import type {
  MaybeElementArray,
  VuactComponentClass,
  VuactElement,
  VuactFunctionComponent,
  VuactRef,
  VuactVueComponentTypeInner,
} from './types';
import { setRawRef } from './utils/vue';
import { ELEMENT_SLOT_PREFIX } from './constants';
import { Fragment } from './fragment';
import {
  applyVueInteropProps,
  applyVueInteropSlots,
  type VueInteropConfig,
} from './vue-interop';

/**
 * vue vnode 转 react element
 * vue 调 react 组件时传递的 slots 内容
 * TODO 可以简单处理转成一个 mock element，之后再转回来，但这样会失去 react 组件对传入的 element 进行处理的能力
 * TODO 可配置简单转换或完全转换
 */
export function vNodeToElement(vnode: any): any {
  if (typeof vnode === 'object' && vnode) {
    let element: VuactElement | MaybeElementArray;
    if (Array.isArray(vnode)) {
      element = vnode.map(vNodeToElement);
    } else {
      const type = vnode.type;
      if (typeof type === 'string' || !type) {
        // native tag
        element = nativeVNodeToElement(vnode);
      } else if (
        (type as VuactVueComponentTypeInner)._$origin_react_component
      ) {
        // react-to-vue 转过来的组件，比如在 vue 中调用 react 组件传入了 react-to-vue 转换的 vnode
        element = reactComponentVNodeToElement(vnode);
      } else if (type === VText) {
        return vnode.children;
      } else if (type === VFragment) {
        element = fragmentVNodeToElement(vnode);
      } else if (type === VComment) {
        return null;
      } else {
        // vue component
        element = vueComponentVNodeToElement(vnode);
      }
      // TODO 是否需要处理 Teleport
    }

    // 在 clone 时丢掉
    element._$vue_vnode = vnode;
    // 需要在 clone 时保留
    element._$origin_vue_vnode = vnode;
    return element;
  }
  // string | number | boolean | null | undefined
  // XXX 暂不处理非法 vnode
  return vnode;
}

function nativeVNodeToElement(vnode: VNode) {
  // TODO props 转换可以 lazy
  const props: Record<string, any> = {};
  for (const key in vnode.props) {
    const prop = vnode.props[key];
    if (key === 'class') {
      props.className = prop;
    } else if (key === 'style') {
      props.style = vueStyleToReactStyle(prop);
    } else if (key === 'innerHTML') {
      props.dangerouslySetInnerHTML = {
        __html: prop,
      };
    } else {
      props[key] = prop;
    }
  }

  if (!('dangerouslySetInnerHTML' in props)) {
    const children = (vnode as any).children;
    if (children != null) {
      props.children = vNodeToElement(children as any);
    }
  }

  return createBaseElement(
    vnode.type,
    props,
    vnode.key,
    vueRefToReactRef(vnode.ref)
  );
}

function fragmentVNodeToElement(vnode: VNode) {
  return createBaseElement(
    Fragment,
    {
      children: vNodeToElement(vnode.children as any),
    },
    vnode.key
  );
}

function reactComponentVNodeToElement(vnode: VNode) {
  const props = vuePropsToReactProps(vnode.props);
  applyVNodeChildren(props, vnode.children, true);

  return createBaseElement(
    (vnode.type as VuactVueComponentTypeInner)._$origin_react_component,
    props,
    vnode.key,
    vueRefToReactRef(vnode.ref)
  );
}

function vueComponentVNodeToElement(vnode: VNode) {
  const props = vuePropsToReactProps(vnode.props);
  applyVNodeChildren(
    props,
    vnode.children,
    (vnode.type as any)?._$origin_react_component !== undefined
  );

  return createBaseElement(
    vueToReact(vnode.type as any),
    props,
    vnode.key,
    vueRefToReactRef(vnode.ref)
  );
}

function applyVNodeChildren(
  props: Record<string, any>,
  children: VNode['children'],
  unwrapSingleSlot = false
) {
  if (props.children !== undefined || children == null) {
    return;
  }

  if (typeof children === 'object' && !Array.isArray(children)) {
    const defaultSlot = (children as Record<string, any>).default;
    if (typeof defaultSlot === 'function') {
      if (defaultSlot.length > 0) {
        // render-prop children，例如 Popper/Menu 的 TransitionProps 回调
        props.children = (renderProps: any) =>
          vNodeToElement(defaultSlot(renderProps));
      } else {
        let slotValue: any;
        let deferredRenderProp = false;
        try {
          slotValue = defaultSlot();
        } catch (err) {
          if (
            err instanceof TypeError &&
            /(destructure|Cannot read properties of (undefined|null))/.test(
              err.message
            )
          ) {
            // Vue slot wrapper 丢失原始形参个数；无参调用失败说明这是
            // render-prop children（兜底逻辑与 componentToElement 保持一致）
            deferredRenderProp = true;
          } else {
            throw err;
          }
        }
        if (deferredRenderProp) {
          props.children = (renderProps: any) =>
            vNodeToElement(defaultSlot(renderProps));
        } else {
          if (
            unwrapSingleSlot &&
            Array.isArray(slotValue) &&
            slotValue.length === 1
          ) {
            slotValue = slotValue[0];
          }
          props.children = vNodeToElement(slotValue);
        }
      }
    }
    return;
  }

  props.children = vNodeToElement(children as VNodeChild);
}

function vueRefToReactRef(ref: any) {
  if (!ref) {
    return ref;
  }

  let rRef: VuactRef<any> = ref._$r_ref;
  if (!rRef) {
    rRef = (v: any) => {
      // v 可能是
      // 1. 原始的 vue component instance expose，直接使用
      // 2. vue component instance expose 包装的 react ref value，需要转为原始的 expose
      setRawRef(ref, v);
    };
    ref._$r_ref = rRef;
    rRef._$v_ref = ref;
  }

  return rRef;
}

function isVueComponentObject(value: any): boolean {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }
  if (value._$origin_react_component !== undefined) {
    return true;
  }
  return (
    Object.prototype.hasOwnProperty.call(value, 'setup') ||
    Object.prototype.hasOwnProperty.call(value, 'render') ||
    Object.prototype.hasOwnProperty.call(value, 'template') ||
    Object.prototype.hasOwnProperty.call(value, '__vccOpts')
  );
}

function convertComponentPropValue(value: any): any {
  if (isVueComponentObject(value)) {
    const origin = value._$origin_react_component;
    return origin !== undefined ? origin : vueToReact(value);
  }
  return value;
}

const checkedObjectSet = new WeakSet<object>();

function convertVNodePropValue(value: any): any {
  if (isVNode(value)) {
    return vNodeToElement(value);
  }
  if (isVueComponentObject(value)) {
    return convertComponentPropValue(value);
  }
  if (!value || typeof value !== 'object') {
    return value;
  }
  // React element / 其他内建对象原样保留，避免破坏引用语义
  if ((value as any).$$typeof || checkedObjectSet.has(value)) {
    return value;
  }

  if (Array.isArray(value)) {
    let changed = false;
    const result = new Array(value.length);
    for (let i = 0; i < value.length; i++) {
      const item = value[i];
      const converted = convertVNodePropValue(item);
      result[i] = converted;
      if (converted !== item) {
        changed = true;
      }
    }
    if (changed) {
      return result;
    }
    if (!isProxy(value)) {
      checkedObjectSet.add(value);
    }
    return value;
  }

  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) {
    return value;
  }

  let result: Record<string, any> | null = null;
  for (const key in value) {
    if (!Object.prototype.hasOwnProperty.call(value, key)) {
      continue;
    }
    const item = value[key];
    const converted = convertVNodePropValue(item);
    if (converted !== item) {
      if (!result) {
        result = { ...value };
      }
      (result as Record<string, any>)[key] = converted;
    }
  }
  if (result) {
    return result;
  }
  if (!isProxy(value)) {
    checkedObjectSet.add(value);
  }
  return value;
}

export function vuePropsToReactProps(props: any) {
  const reactProps: Record<string, any> = {};
  for (const key in props) {
    // Vue/VNode 内部键（key/ref）不属于 React props，透传时需要跳过。
    // 这里用两次字符串比较而不是 Set#has：该循环是每次 props 转换的热路径，
    // 每个键一次 Set 查找实测约 5.4ns，两次比较约 1.2ns（13 键 props 差 ~55ns/次）。
    if (key === 'key' || key === 'ref') {
      continue;
    }
    const prop = props[key];
    if (key === 'class') {
      reactProps.className = prop;
    } else if (key === 'style') {
      reactProps.style = vueStyleToReactStyle(prop);
    } else if (key === 'innerHTML') {
      reactProps.dangerouslySetInnerHTML = {
        __html: prop,
      };
    } else {
      reactProps[key] = convertVNodePropValue(prop);
    }
  }

  return reactProps;
}

/**
 * vue slot 转为 react prop 的配置
 */
export interface SlotTransformConfig {
  /**
   * 是否将 slot 转为 element prop，立即执行 slot
   * 默认值
   * default slot: 默认为 true，默认会作为 children element prop
   * 其它默认为 false
   * 也可以在 slot name 名字前加上 ELEMENT_SLOT_PREFIX 前缀开启
   */
  elementProp?: boolean;
  /**
   * 是否将 slot 结果转为 element
   * 默认 false
   * 当 react 组件内部需要对 element 进行处理时需要开启，比如 react 组件内部使用 React.Children 或 React.cloneElement 等
   */
  transformVNode?: boolean;
  /**
   * 单子节点 slot 需要作为 React.Children.only 可接受的 ReactElement 时开启。
   * Vue slot 默认返回数组，Dropdown 这类组件要求 children 是单个元素。
   */
  unwrapSingle?: boolean;
}

export interface PropTransformConfig {
  prop: string;
  transform?: (vuePropValue: any) => any;
}

export type VuePropsTransformConfig = Record<
  string,
  string | PropTransformConfig
>;

function applyVuePropsTransform(
  props: Record<string, any>,
  attrs: Record<string, unknown>,
  vuePropsTransformConfig?: VuePropsTransformConfig
) {
  if (!vuePropsTransformConfig) {
    return;
  }

  for (const vueProp in vuePropsTransformConfig) {
    if (!(vueProp in attrs)) {
      continue;
    }

    const config = vuePropsTransformConfig[vueProp];
    const reactProp = typeof config === 'string' ? config : config.prop;
    const transform = typeof config === 'string' ? undefined : config.transform;
    const vuePropValue = attrs[vueProp];
    props[reactProp] = transform ? transform(vuePropValue) : vuePropValue;
    if (vueProp !== reactProp) {
      delete props[vueProp];
    }
  }
}

export function componentToElement(
  componentType: VuactFunctionComponent<any> | VuactComponentClass<any>,
  attrs: Record<string, unknown>,
  slots: Record<string, any>,
  ref?: VuactElement['ref'],
  slotsTransformConfig?: Record<string, SlotTransformConfig>,
  vuePropsTransformConfig?: VuePropsTransformConfig,
  vueInterop?: VueInteropConfig
) {
  const props = vuePropsToReactProps(attrs);
  applyVuePropsTransform(props, attrs, vuePropsTransformConfig);
  applyVueInteropProps(props, vueInterop);
  const { props: interopProps, handledSlots } = applyVueInteropSlots(
    props,
    slots,
    vueInterop
  );

  // 处理 slots
  // TODO 延迟计算?
  // TODO 使用 vnode.children 避免 warning?
  for (const key in slots) {
    if (handledSlots.has(key)) {
      continue;
    }

    const slot = slots[key];
    if (!slot) {
      continue;
    }

    let elementProp: boolean | undefined;
    let transformVNode: boolean | undefined;
    let slotTransformConfig: SlotTransformConfig | undefined;
    let propName = key;
    if (key.startsWith(ELEMENT_SLOT_PREFIX)) {
      propName = key.slice(ELEMENT_SLOT_PREFIX.length);
      elementProp = true;
    }

    if (slotsTransformConfig) {
      slotTransformConfig = slotsTransformConfig[propName];
      if (slotTransformConfig) {
        if (elementProp === undefined) {
          elementProp = slotTransformConfig.elementProp;
        }
        transformVNode = slotTransformConfig.transformVNode;
      }
    }

    if (key === 'default') {
      propName = 'children';
      if (elementProp === undefined) {
        elementProp = true;
      }
    }

    let prop: any;
    const slotResult = () => {
      const value = slot();
      if (
        transformVNode &&
        slotTransformConfig?.unwrapSingle &&
        Array.isArray(value) &&
        value.length === 1
      ) {
        return value[0];
      }
      return value;
    };

    if (elementProp) {
      let slotInvoked = false;
      let slotValue: any;
      let deferredRenderProp = false;
      try {
        slotValue = slotResult();
        slotInvoked = true;
      } catch (err) {
        if (
          err instanceof TypeError &&
          /(destructure|Cannot read properties of (undefined|null))/.test(
            err.message
          )
        ) {
          // Vue slot wrapper 丢失原始形参个数；无参调用失败说明这是
          // render-prop children（如 Popper 的 TransitionProps 回调）
          deferredRenderProp = true;
        } else {
          throw err;
        }
      }
      if (deferredRenderProp) {
        prop = (...args: any[]) => {
          const value = slot(...args);
          if (transformVNode) {
            if (Array.isArray(value) && value.length === 1) {
              return vNodeToElement(value[0]);
            }
            return vNodeToElement(value);
          }
          return value;
        };
      } else if (transformVNode) {
        prop = vNodeToElement(slotValue);
      } else if (slotInvoked) {
        prop = slotValue;
      }
    } else {
      if (transformVNode) {
        prop = (...args: any[]) => {
          const value = slots[key]?.(...args);
          if (
            slotTransformConfig?.unwrapSingle &&
            Array.isArray(value) &&
            value.length === 1
          ) {
            return vNodeToElement(value[0]);
          }
          return vNodeToElement(value);
        };
      } else {
        prop = slot;
      }
    }
    interopProps[propName] = prop;
  }

  return createBaseElementWithDefaultProps(
    componentType,
    interopProps,
    null,
    ref,
    undefined,
    true,
    true
  );
}
