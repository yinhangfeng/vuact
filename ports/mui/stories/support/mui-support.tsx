// @ts-nocheck -- 作为 MUI 官方 demo 的 Vue/React 桥接层，运行时由 Storybook smoke 覆盖。
import * as React from 'react';
import { computed, defineComponent, h, inject, provide } from 'vue';
import {
  Box,
  ThemeProvider as MuiThemeProvider,
  createTheme,
  useTheme,
} from '../../src';
import { r2v } from 'vuact';
export { createSvgIcon } from './create-svg-icon';

const slotConfig = {
  slotsTransformConfig: {
    default: { transformVNode: true },
  },
};

const ReactThemeProvider = r2v(MuiThemeProvider as any, slotConfig as any);
const MUI_THEME_KEY = Symbol('vuact-mui-docs-theme');
const fallbackTheme = createTheme();

export const ThemeProvider = defineComponent({
  name: 'MuiDocsThemeProvider',
  props: {
    theme: { type: Object as any, required: true },
  },
  setup(props, { slots }) {
    provide(
      MUI_THEME_KEY,
      computed(() => props.theme)
    );
    return () => h(ReactThemeProvider, { theme: props.theme }, slots);
  },
});

function isVueComponent(value: any) {
  return (
    !!value &&
    typeof value === 'object' &&
    (value.setup !== undefined ||
      value.render !== undefined ||
      value.template !== undefined ||
      value.__vccOpts !== undefined ||
      value._$origin_react_component !== undefined)
  );
}

/**
 * Vue 侧兼容 MUI `styled(Component)(styles)` 的轻量实现：
 * 复用 MUI 的 sx/theme 系统，避免在 Vue 树中直接渲染 React styled 组件。
 */
export function styled(Component: any, _options?: any) {
  return (styleArg: any) =>
    defineComponent({
      name: 'MuiDocsStyled',
      inheritAttrs: false,
      setup(_, { attrs, slots }) {
        const themeRef = inject<any>(MUI_THEME_KEY, null);
        return () => {
          const theme = themeRef?.value ?? fallbackTheme;
          const { sx: sxProp, ownerState, ...rest } = attrs as any;
          const resolved =
            typeof styleArg === 'function'
              ? styleArg({ theme, ownerState: ownerState ?? attrs })
              : styleArg;
          const targetProps: Record<string, any> = {
            ...rest,
            sx: [resolved, sxProp],
          };

          if (typeof Component === 'function' && !isVueComponent(Component)) {
            const children = slots.default ? slots.default() : undefined;
            return Component(
              { ...targetProps, children },
              { attrs: targetProps, slots }
            );
          }

          if (typeof Component === 'string') {
            return h(Box, { ...targetProps, component: Component }, slots);
          }

          return h(Component, targetProps, slots);
        };
      },
    });
}

const isElementNode = (value: any) =>
  !!value && typeof value === 'object' && value.nodeType === 1;

const findDomInVNode = (vnode: any): Element | null => {
  if (!vnode || typeof vnode !== 'object') return null;
  if (vnode.component) {
    const found = findDomInVNode(vnode.component.subTree);
    if (found) return found;
  }
  const el = vnode.el;
  if (Array.isArray(el)) {
    const found = el.find(isElementNode);
    if (found) return found;
  } else if (isElementNode(el)) {
    return el;
  }
  if (Array.isArray(vnode.children)) {
    for (const child of vnode.children) {
      const found = findDomInVNode(child);
      if (found) return found;
    }
  }
  return null;
};

const resolveVueElement = (value: any) => {
  if (!value || typeof value !== 'object' || isElementNode(value))
    return value ?? null;
  if ('$el' in value || '$' in value) {
    if (isElementNode(value.$el)) return value.$el;
    const instance = value.$;
    if (instance) {
      const found = findDomInVNode(instance.subTree);
      if (found) return found;
    }
    if (value.$el && value.$el.nodeType === 8) return null;
    return value.$el ?? null;
  }
  return value;
};

const vueElementRefCache = new WeakMap<object, (value: any) => void>();

/**
 * 将 React 风格的 ref（useRef 对象或回调）接到 Vue JSX 的 ref 上。
 * Vue 对组件 ref 传入的是组件 public instance（或注释锚点），这里还原成 DOM 节点，
 * 并缓存回调保证 render 之间 ref 身份稳定，避免重复触发导致 React 状态循环更新。
 */
export function vueElementRef(target: any) {
  if (!target) return target;
  if (typeof target !== 'object' && typeof target !== 'function') return target;
  let cached = vueElementRefCache.get(target);
  if (!cached) {
    let previous: any = undefined;
    let hasPrevious = false;
    cached = (value: any) => {
      const element = resolveVueElement(value);
      if (hasPrevious && element === previous) return;
      hasPrevious = true;
      previous = element;
      if (typeof target === 'function') {
        target(element);
      } else if (target.__v_isRef) {
        target.value = element;
      } else {
        target.current = element;
      }
    };
    vueElementRefCache.set(target, cached);
  }
  return cached;
}
