import {
  createCommentVNode,
  createVNode,
  defineComponent,
  getCurrentInstance,
  inject,
  KeepAlive,
  onErrorCaptured,
  onMounted,
  onUpdated,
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
import {
  SSRViewTransitionContextKey,
  createEmptySSRVTState,
  getClearedHostSSRVTState,
  getSuspenseContentSSRState,
  getSuspenseFallbackSSRState,
  getVNodeSSRVTState,
  withActiveSSRVTState,
} from './ssr-view-transition';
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

function vnodeHasRenderableContent(node: any): boolean {
  if (node == null || typeof node === 'boolean') {
    return false;
  }
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node).length > 0;
  }
  if (Array.isArray(node)) {
    return node.some(vnodeHasRenderableContent);
  }
  if (typeof node !== 'object') {
    return false;
  }
  const typeDesc = typeof node.type === 'symbol' ? String(node.type) : '';
  if (typeDesc.includes('Comment') || typeDesc.includes('v-cmt')) {
    return false;
  }
  if (typeDesc.includes('Text') || typeDesc.includes('v-txt')) {
    return String(node.children ?? '').length > 0;
  }
  if (
    node.type === Fragment ||
    typeDesc.includes('Fragment') ||
    typeDesc.includes('v-fgt') ||
    Array.isArray(node.children)
  ) {
    return vnodeHasRenderableContent(node.children);
  }
  return true;
}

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
    const injectedVTState = inject(SSRViewTransitionContextKey, undefined);
    const parentVTState =
      getVNodeSSRVTState(suspenseInstance?.vnode) ??
      injectedVTState ??
      createEmptySSRVTState();
    const fallbackVTState = getSuspenseFallbackSSRState(parentVTState);
    const contentVTState = getSuspenseContentSSRState(parentVTState);
    const renderContentSlot = () =>
      withActiveSSRVTState(contentVTState, () => slots.default?.());
    const ssrSuspenseState = (config as any)?.__vuactSSRSuspenseState as
      | {
          counter: number;
          suspended: Set<number>;
          changed: boolean;
          staticPrerender?: boolean;
          tempSuspended?: Set<number>;
          errored?: Set<number>;
          wasPending?: Set<number>;
          streaming?: boolean;
          pendingEntries?: Array<{
            thenable: PromiseLike<unknown>;
            boundaryId: number;
            settled: boolean;
            rejected: boolean;
            reason?: unknown;
          }>;
          prewarmFallbacks?: boolean;
          prewarmedBoundaries?: Set<number>;
          prewarmTraversal?: boolean;
          prewarming?: boolean;
          prewarmError?: unknown;
          prewarmFallback?: (fallbackVNode: any, parent: any) => void;
          prewarmNested?: (children: any, parent: any) => void;
          onError?: (
            error: unknown,
            errorInfo: { componentStack?: string }
          ) => string | void;
          signal?: AbortSignal;
          abortedBeforeSuspend?: boolean;
        }
      | undefined;
    const ssrBoundaryId =
      config?.isSSR && ssrSuspenseState ? ssrSuspenseState.counter++ : -1;
    const suspended = shallowRef(false);
    const thenableSet = new Set<any>();
    let finishCallbacks: (() => void)[] = [];
    let hasContent = false;
    let preserveSuspension = false;
    let committedChildren: any = undefined;
    let pendingCommittedChildren: any = undefined;
    const resourceChecker = (config as any)?.checkSuspenseResource as
      | ((vnode: any) => PromiseLike<void> | null)
      | undefined;

    function normalizeSuspenseChildren(children: any): any {
      return children;
    }

    function handleResourceSuspension(thenable: PromiseLike<void>): void {
      if (thenableSet.has(thenable)) {
        return;
      }
      const preserve =
        hasContent &&
        !suspended.value &&
        (!resourceChecker ||
          vnodeHasRenderableContent(
            committedChildren !== undefined
              ? committedChildren
              : pendingCommittedChildren
          )) &&
        isInTransitionUpdateTree(suspenseInstance, suspenseInstance);
      thenableSet.add(thenable);
      if (preserve) {
        preserveSuspension = true;
        markTransitionSuspensePending(thenable);
      } else if (thenableSet.size === 1) {
        queuePostFlushCb(() => {
          if (thenableSet.has(thenable) && !preserveSuspension) {
            suspended.value = true;
          }
        });
      }
      if (props.suspenseCallback) {
        props.suspenseCallback(thenableSet);
      }
      const onFinish = () => {
        markTransitionSuspenseResolved(thenable);
        thenableSet.delete(thenable);
        if (thenableSet.size === 0) {
          preserveSuspension = false;
          suspended.value = false;
          const proxy = (suspenseInstance as any)?.proxy;
          if (proxy && typeof proxy.$forceUpdate === 'function') {
            proxy.$forceUpdate();
          }
        }
      };
      thenable.then(onFinish, onFinish);
    }

    function checkPendingResource(children: any): PromiseLike<void> | null {
      if (!resourceChecker) {
        return null;
      }
      if (Array.isArray(children)) {
        for (const child of children) {
          const pending = resourceChecker(child);
          if (pending) {
            return pending;
          }
        }
        return null;
      }
      return resourceChecker(children);
    }

    onMounted(() => {
      if (pendingCommittedChildren !== undefined) {
        committedChildren = pendingCommittedChildren;
      }
    });
    onUpdated(() => {
      if (pendingCommittedChildren !== undefined) {
        committedChildren = pendingCommittedChildren;
      }
    });

    function onError(error: any, instance?: ComponentPublicInstance | null) {
      if (
        config?.isSSR &&
        ssrSuspenseState?.staticPrerender &&
        ssrSuspenseState.prewarming
      ) {
        if (ssrSuspenseState.prewarmError === undefined) {
          ssrSuspenseState.prewarmError = error;
        }
        return false;
      }
      if (config?.isSSR && ssrSuspenseState?.staticPrerender) {
        if (isThenable(error)) {
          const inFallback =
            ssrBoundaryId >= 0 &&
            (ssrSuspenseState.tempSuspended?.has(ssrBoundaryId) ||
              ssrSuspenseState.errored?.has(ssrBoundaryId) ||
              ssrSuspenseState.suspended.has(ssrBoundaryId));
          if (inFallback) {
            // The fallback of an already suspended boundary suspended too.
            // Let an ancestor boundary handle it (or fail the root shell).
            return;
          }
          if (ssrBoundaryId >= 0 && ssrSuspenseState.pendingEntries) {
            if (ssrSuspenseState.signal?.aborted) {
              ssrSuspenseState.abortedBeforeSuspend = true;
            }
            ssrSuspenseState.wasPending?.add(ssrBoundaryId);
            ssrSuspenseState.pendingEntries.push({
              thenable: error,
              boundaryId: ssrBoundaryId,
              settled: false,
              rejected: false,
            });
            return false;
          }
          return;
        }
        if (ssrBoundaryId >= 0) {
          const alreadyFallback =
            ssrSuspenseState.errored?.has(ssrBoundaryId) ||
            ssrSuspenseState.suspended.has(ssrBoundaryId) ||
            ssrSuspenseState.tempSuspended?.has(ssrBoundaryId);
          if (alreadyFallback) {
            return;
          }
          ssrSuspenseState.errored?.add(ssrBoundaryId);
          ssrSuspenseState.changed = true;
          if (typeof ssrSuspenseState.onError === 'function') {
            ssrSuspenseState.onError(error, { componentStack: '' });
          }
          return false;
        }
        return;
      }

      if (!isThenable(error)) {
        return;
      }

      if (config?.isSSR) {
        if (ssrSuspenseState && ssrBoundaryId >= 0) {
          if (!ssrSuspenseState.suspended.has(ssrBoundaryId)) {
            ssrSuspenseState.suspended.add(ssrBoundaryId);
            ssrSuspenseState.changed = true;
          }
        }
        suspended.value = true;
        return false;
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
          (!resourceChecker ||
            vnodeHasRenderableContent(
              committedChildren !== undefined
                ? committedChildren
                : pendingCommittedChildren
            )) &&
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
      if (config?.isSSR) {
        if (ssrSuspenseState?.staticPrerender) {
          const id = ssrBoundaryId;
          if (
            id >= 0 &&
            (ssrSuspenseState.errored?.has(id) ||
              ssrSuspenseState.suspended.has(id) ||
              ssrSuspenseState.tempSuspended?.has(id))
          ) {
            const fallbackVNode = elementToVNode(
              props.fallback,
              renderContext,
              config,
              fallbackVTState
            );
            if (
              id >= 0 &&
              ssrSuspenseState.streaming &&
              ssrSuspenseState.tempSuspended?.has(id)
            ) {
              return [
                createCommentVNode('$?B:' + id),
                createVNode('template', { id: 'B:' + id }),
                fallbackVNode,
                createCommentVNode('/$'),
              ];
            }
            return fallbackVNode;
          }
          let children: any;
          const shouldPrewarm =
            id >= 0 &&
            ssrSuspenseState.prewarmFallbacks &&
            !!ssrSuspenseState.prewarmFallback &&
            !ssrSuspenseState.prewarmedBoundaries?.has(id);
          if (shouldPrewarm) {
            ssrSuspenseState.prewarmedBoundaries?.add(id);
            const fallbackVNode = elementToVNode(
              props.fallback,
              renderContext,
              config,
              fallbackVTState
            );
            ssrSuspenseState.prewarmFallback!(fallbackVNode, suspenseInstance);
            if (ssrSuspenseState.prewarmTraversal) {
              return null;
            }
            const res = renderContentSlot();
            children = Array.isArray(res) && res.length === 1 ? res[0] : res;
            if (children != null && ssrSuspenseState.prewarmNested) {
              const previousTraversal = ssrSuspenseState.prewarmTraversal;
              const previousCounter = ssrSuspenseState.counter;
              ssrSuspenseState.prewarmTraversal = true;
              try {
                ssrSuspenseState.prewarmNested(children, suspenseInstance);
              } finally {
                ssrSuspenseState.prewarmTraversal = previousTraversal;
                ssrSuspenseState.counter = previousCounter;
              }
            }
          } else {
            const res = renderContentSlot();
            children = Array.isArray(res) && res.length === 1 ? res[0] : res;
          }
          if (id >= 0 && ssrSuspenseState.wasPending?.has(id)) {
            if (ssrSuspenseState.streaming) {
              return [
                createCommentVNode('$B:' + id),
                children,
                createCommentVNode('/$B:' + id),
              ];
            }
            return [
              createCommentVNode('$'),
              children,
              createCommentVNode('/$'),
            ];
          }
          return children;
        }
        if (
          ssrSuspenseState &&
          ssrBoundaryId >= 0 &&
          ssrSuspenseState.suspended.has(ssrBoundaryId)
        ) {
          return elementToVNode(
            props.fallback,
            renderContext,
            config,
            fallbackVTState
          );
        }
        // Keep the same client subtree shape (KeepAlive + fallback slot
        // placeholder) so Vue hydration can reuse server markup. Wrapping with
        // KeepAlive does not add DOM nodes of its own.
        return [
          createVNode(KeepAlive, null, () =>
            createVNode(
              KeepAliveRoot,
              { onReady: () => (hasContent = true) },
              slots.default
            )
          ),
          undefined,
        ];
      }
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
      if (!resourceChecker) {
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
            ? elementToVNode(
                props.fallback,
                renderContext,
                config,
                fallbackVTState
              )
            : undefined,
        ];
      }
      const rawChildren = slots.default?.();
      const children = normalizeSuspenseChildren(rawChildren);
      const pendingResource = checkPendingResource(children);
      let blockingResource = false;
      if (pendingResource) {
        handleResourceSuspension(pendingResource);
        blockingResource = !preserveSuspension;
      }
      if (!blockingResource && !suspended.value) {
        pendingCommittedChildren = children;
      }
      const contentChildren = preserveSuspension
        ? committedChildren !== undefined
          ? committedChildren
          : children
        : children;
      return [
        createVNode(
          KeepAlive,
          null,
          suspended.value || blockingResource
            ? undefined
            : () =>
                createVNode(
                  KeepAliveRoot,
                  { onReady: () => (hasContent = true) },
                  () => contentChildren
                )
        ),
        suspended.value || blockingResource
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
