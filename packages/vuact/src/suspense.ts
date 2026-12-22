import {
  createVNode,
  defineComponent,
  getCurrentInstance,
  KeepAlive,
  onErrorCaptured,
  onMounted,
  shallowRef,
  type PropType,
  type ComponentInternalInstance,
  queuePostFlushCb,
  type ComponentPublicInstance,
} from 'vue';
import type React from 'react';
import { REACT_SUSPENSE_TYPE } from './symbols';
import { vueToReact } from './vue-to-react';
import { isThenable } from './thenable';
import { useConfig } from './config';
import { useRenderContext } from './render-context';
import { elementToVNode } from './element-to-vnode';
import type {
  ThenableErrorExtra,
  VuactComponentInternalInstance,
} from './types';
import { Fragment } from './fragment';
import {
  isInTransitionUpdateTree,
  markTransitionSuspensePending,
  markTransitionSuspenseResolved,
} from './transition';

const VSuspense = defineComponent({
  name: 'Suspense',
  $$typeof: REACT_SUSPENSE_TYPE,
  props: {
    fallback: {
      type: null as any as PropType<any>,
    },
    suspenseCallback: {
      type: Function,
    },
    /**
     * root 使用的 Suspense，suspense 时渲染内容保持不变
     */
    noFallback: {
      type: Boolean,
    },
  },
  setup(props, { slots }) {
    const suspenseInstance = getCurrentInstance();
    const renderContext = useRenderContext();
    const config = useConfig();
    const suspended = shallowRef(false);
    const thenableSet = new Set<any>();
    let finishCallbacks: (() => void)[] = [];
    let hasContent = false;
    let preserveSuspension = false;

    function onError(error: any, instance?: ComponentPublicInstance | null) {
      if (!isThenable(error)) {
        return;
      }

      const errorInstance =
        (error as ThenableErrorExtra)._$vInstance ??
        (instance?.$ as VuactComponentInternalInstance);

      thenableSet.add(error);
      if (thenableSet.size > 1 && preserveSuspension) {
        markTransitionSuspensePending(error);
      }
      if (thenableSet.size === 1) {
        // Keep previously committed content when a Transition update suspends.
        // Initial mounts and non-transition updates still show the fallback.
        preserveSuspension =
          hasContent &&
          !suspended.value &&
          !!errorInstance &&
          isInTransitionUpdateTree(errorInstance, suspenseInstance);
        if (preserveSuspension) {
          markTransitionSuspensePending(error);
        }
        queuePostFlushCb(() => {
          if (thenableSet.size && !preserveSuspension) {
            suspended.value = true;
          }
        });
        // 同步设置会导致首次出错时的 keepalive 无法缓存
        // suspended.value = true;
        if (props.suspenseCallback) {
          props.suspenseCallback(thenableSet);
        }
      }

      if (errorInstance) {
        let updateInstance: VuactComponentInternalInstance | null =
          errorInstance;
        if (errorInstance._$shouldDestroy) {
          updateInstance = errorInstance.parent;
        }
        let retryInstance = updateInstance;
        for (
          let current = updateInstance;
          current && current !== suspenseInstance;
          current = current.parent
        ) {
          if (
            (current as VuactComponentInternalInstance)
              ._$vuactInternalInstance ||
            (current as any)._$forceUpdate
          ) {
            retryInstance = current;
          }
        }
        const internalInstance = (
          retryInstance as VuactComponentInternalInstance
        )?._$vuactInternalInstance;
        const forceUpdate = (retryInstance as any)?._$forceUpdate;
        if (internalInstance || forceUpdate || errorInstance._$shouldDestroy) {
          finishCallbacks.push(() => {
            if (errorInstance._$shouldDestroy) {
              errorInstance.vnode.key = Symbol();
            }

            if (internalInstance) {
              internalInstance.dirty = true;
              internalInstance.force = true;
              internalInstance.enqueueUpdate();
            } else if (forceUpdate) {
              forceUpdate();
            }
          });
        }
      }

      const onFinish = () => {
        markTransitionSuspenseResolved(error);
        thenableSet.delete(error);
        if (thenableSet.size === 0) {
          // TODO 暂停的组件计数？ 一个组件的 error 只使用最后一次的，组件状态：最后一次渲染的错误，如果错误为空或者 thenable error 结束则认为改组件 suspense 结束
          const wasPreserving = preserveSuspension;
          preserveSuspension = false;
          suspended.value = false;

          const callbacks = finishCallbacks;
          finishCallbacks = [];
          for (const callback of callbacks) {
            callback();
          }
          void wasPreserving;
        }
      };

      error.then(onFinish, onFinish);
      return false;
    }

    onErrorCaptured(onError);
    return () => {
      if (props.noFallback) {
        // 在 VuactRootComponent 中使用
        suspended.value;
        try {
          const res = slots.default?.();
          if (Array.isArray(res) && res.length === 1) {
            return res[0];
          }
          return res;
        } catch (err) {
          // elementToVnode 中 resolveThenable 发生错误
          if (onError(err) !== false) {
            throw err;
          }
        }
      }
      return [
        createVNode(
          KeepAlive,
          null,
          suspended.value
            ? undefined
            : () =>
                createVNode(
                  KeepAliveRoot,
                  { onReady: () => (hasContent = true) },
                  slots.default
                )
        ),
        suspended.value
          ? elementToVNode(props.fallback, renderContext, config)
          : undefined,
      ];
    };
  },
});

(VSuspense as any).__vuactSuspense = true;

const Suspense = vueToReact(VSuspense) as typeof React.Suspense;

const KeepAliveRoot = defineComponent({
  name: 'KeepAliveRoot',
  props: {
    onReady: Function,
  },
  setup(props, { slots }) {
    onMounted(() => props.onReady?.());
    return () => {
      // TODO elementToVnode 中 resolveThenable 发生错误处理
      return slots.default?.();
    };
  },
});

// TODO
const SuspenseList = Fragment; //as typeof React.SuspenseList;

/**
 * 可以 vue 中使用的 React Suspense
 */
const VuactSuspense = VSuspense;

export { VuactSuspense, Suspense, SuspenseList };
