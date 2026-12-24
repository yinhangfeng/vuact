import {
  computed,
  defineComponent,
  getCurrentInstance,
  inject,
  provide,
  toRef,
  watch,
  type InjectionKey,
  type MaybeRefOrGetter,
  type PropType,
  type Ref,
  type ShallowRef,
} from 'vue';
import type React from 'react';
import type { Context } from 'react';
import type {
  VuactComponent,
  VuactComponentInternalInstance,
  VuactContext,
} from './types';
import {
  REACT_CONSUMER_TYPE,
  REACT_CONTEXT_TYPE,
  REACT_PROVIDER_TYPE,
} from './symbols';
import { vueToReact } from './vue-to-react';
import { currentRenderingInstance } from './render-context';

export interface GlobalContext {
  // legacy context
  context?: ShallowRef<any>;
  // Provider context
  providers: Record<string, Ref<any>>;
}

const globalContextKey: InjectionKey<GlobalContext> = '_$vuact_context' as any;

export function useGlobalContext() {
  return inject(globalContextKey, {
    providers: {},
  });
}

export function useGlobalChildContext(
  globalContext: GlobalContext,
  isContextProvider?: boolean
) {
  let globalChildContext = globalContext;
  if (isContextProvider) {
    globalChildContext = {
      context: globalContext.context,
      providers: globalContext.providers,
    };
    provide(globalContextKey, globalChildContext);
  } else if (!('context' in globalContext)) {
    // root component
    provide(globalContextKey, globalContext);
  }

  return globalChildContext;
}

let contextIndex = 0;

export function createContext<T>(defaultValue: T): Context<T> {
  const contextId = '$c_' + contextIndex++;

  const Provider: any = vueToReact(
    defineComponent({
      name: 'Provider',
      inheritAttrs: false,
      props: {
        value: {
          type: null as any as PropType<any>,
        },
      },
      setup: (props, { slots }) => {
        const instance = getCurrentInstance();
        // Vue 中声明过的 prop 始终 `in props`，无法用 `'value' in props` 判断
        // 是否漏传；因此直接检查 vnode 上实际传入的 props。
        const passedProps = (instance?.vnode?.props || {}) as Record<
          string,
          any
        >;
        // 告警按 context 实例去重：每个 context 最多告一次，而不是全进程只告一次
        if (
          __DEV__ &&
          !('value' in passedProps) &&
          !(context as any)._$warnedNoValueProp
        ) {
          (context as any)._$warnedNoValueProp = true;
          console.error(
            'The `value` prop is required for the `<Context.Provider>`. ' +
              'Did you misspell it or forget to pass it?'
          );
        }
        provideContext(context, () => props.value);

        return () => {
          return slots.default?.();
        };
      },
    })
  );

  const Consumer: any = class Consumer {
    render(this: VuactComponent<React.ConsumerProps<T>>) {
      const provider =
        this._$internalInstance!.globalContext.providers[contextId];
      // React 语义：仅在没有 Provider 时才使用 defaultValue
      return this.props.children?.(
        provider == null ? defaultValue : provider.value
      );
    }
  };

  const context = { ...Provider } as VuactContext<T>;
  context.$$typeof = REACT_CONTEXT_TYPE;
  context._id = contextId;
  context._defaultValue = defaultValue;
  context._defaultValueProvider = {
    value: defaultValue,
  };
  context.Consumer = Consumer;
  // React 19: <Context.Provider> 就是 Context 本身（Provider === Context）。
  // context 通过 spread 继承了 Vue 包装组件的 `_$origin_vue_component`，
  // 因此 `createElement(Theme.Provider, { value })` 仍会走 Provider 组件渲染，
  // 同时保留 Context 元素的 `$$typeof === REACT_CONTEXT_TYPE`。
  context.Provider = context as unknown as Context<T>['Provider'];
  (context as any)._context = context;
  // 保留旧版兼容：Provider 包装器（内部组件）可被识别为 Provider。
  Provider.$$typeof = REACT_PROVIDER_TYPE;
  Provider._context = context;
  Consumer.$$typeof = REACT_CONSUMER_TYPE;
  Consumer._context = context;
  return context;
}

export function readContext<T = any>(context: VuactContext<T>) {
  let instance = currentRenderingInstance;
  if (!instance) {
    // elementToVnode readContext 时 currentRenderingInstance 为 null
    instance = (getCurrentInstance() as VuactComponentInternalInstance)
      ._$vuactInternalInstance;
  }
  const provider = instance!.globalContext.providers[context._id];
  // React 语义：仅在没有 Provider 时才使用 defaultValue
  return provider == null ? context._defaultValue : provider.value;
}

export function isContext(obj: any): obj is VuactContext<any> {
  return obj && obj.$$typeof === REACT_CONTEXT_TYPE;
}

export function createServerContext() {
  throw new Error('Not implemented');
}

/**
 * vue 给 react 提供 context
 * @param context react context
 * @param value context 值的 ref 或 getter
 */
export function provideContext<T>(
  context: Context<T>,
  value: MaybeRefOrGetter<T>
) {
  const globalContext = useGlobalContext();
  const globalChildContext = useGlobalChildContext(globalContext, true);
  const contextId = (context as VuactContext)._id;
  globalChildContext.providers = {
    ...globalContext.providers,
    [contextId]: toRef(value),
  };
}

/**
 * vue 获取 react context
 */
export function injectContext<T>(context: Context<T>) {
  const globalContext = useGlobalContext();
  const contextId = (context as VuactContext<T>)._id;

  return computed(() => {
    const provider = globalContext.providers[contextId];
    // React 语义：只有“不存在 Provider”时才回退 defaultValue；
    // Provider 显式提供 null/undefined 时应透传该值，不能再回退到 defaultValue。
    return (
      provider == null
        ? (context as VuactContext<T>)._defaultValue
        : provider.value
    ) as T;
  });
}

/**
 * react 向 vue 提供 context
 */
export const VueContextProvider = vueToReact(
  defineComponent({
    name: 'VueContextProvider',
    props: {
      contextKey: {
        type: [String, Symbol],
        required: true,
      },
      value: {
        type: null as any as PropType<any>,
      },
    },
    setup(props, { slots }) {
      provide(props.contextKey, props.value);
      const instance = getCurrentInstance()!;
      // @private providers 是私有属性
      const providers = (instance as any).providers;
      watch(
        () => props.value,
        (value) => {
          // XXX 不应该允许 vue context 修改
          providers[props.contextKey] = value;
        }
      );
      return () => {
        return slots.default?.();
      };
    },
  })
);
