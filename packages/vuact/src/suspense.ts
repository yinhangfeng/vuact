import {
  createCommentVNode,
  createStaticVNode,
  createVNode,
  defineComponent,
  getCurrentInstance,
  inject,
  KeepAlive,
  provide,
  onErrorCaptured,
  onBeforeUnmount,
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
import { createAnchorlessFragment } from './anchorless-fragment';
import { syncComponentVNodeEl } from './component-el';
import {
  isInTransitionUpdateTree,
  markTransitionSuspensePending,
  markTransitionSuspenseResolved,
} from './transition';

export const SSR_SUSPENSE_LIST_CONTEXT = Symbol('vuactSsrSuspenseList');

interface SSRSuspenseListItem {
  kind: 'boundary' | 'list';
  id?: number;
  list?: SSRSuspenseListInfo;
}

interface SSRSuspenseListInfo {
  id: number;
  revealOrder: string;
  tail: string;
  parent?: SSRSuspenseListInfo;
  items: SSRSuspenseListItem[];
}

function unwrapSuspenseChildren(res: any): any {
  return Array.isArray(res) && res.length === 1 ? res[0] : res;
}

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
          handledErrors?: Set<unknown>;
          streaming?: boolean;
          streamPhase?: 'discover' | 'shell' | 'final';
          boundaryCache?: Map<number, any>;
          boundaryListParents?: Map<number, SSRSuspenseListInfo>;
          suspenseLists?: Map<number, SSRSuspenseListInfo>;
          rootSuspenseLists?: SSRSuspenseListInfo[];
          suspenseListCounter?: number;
          revealedBoundaries?: Set<number>;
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
          togetherFallbackQueue?: { id: number; fallback: any }[];
          togetherFallbackQueued?: Set<number>;
        }
      | undefined;
    const ssrBoundaryId =
      config?.isSSR && ssrSuspenseState ? ssrSuspenseState.counter++ : -1;
    const ssrListContext =
      config?.isSSR && ssrSuspenseState?.streaming
        ? (inject(SSR_SUSPENSE_LIST_CONTEXT, undefined) as
            | SSRSuspenseListInfo
            | undefined)
        : undefined;
    if (
      config?.isSSR &&
      ssrSuspenseState?.streaming &&
      ssrBoundaryId >= 0 &&
      ssrListContext
    ) {
      ssrListContext.items.push({ kind: 'boundary', id: ssrBoundaryId });
      ssrSuspenseState.boundaryListParents?.set(ssrBoundaryId, ssrListContext);
    }
    const suspended = shallowRef(false);
    const thenableSet = new Set<any>();
    let finishCallbacks: (() => void)[] = [];
    let hasContent = false;
    let preserveSuspension = false;
    let committedChildren: any = undefined;
    let pendingCommittedChildren: any = undefined;
    let unmounted = false;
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
        if (unmounted) {
          return;
        }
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

    onBeforeUnmount(() => {
      // Detach pending thenables so their settled callbacks cannot retry or
      // force-update instances that are already unmounted.
      unmounted = true;
      finishCallbacks = [];
      thenableSet.clear();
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
            ssrSuspenseState.changed = true;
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
          ssrSuspenseState.handledErrors?.add(error);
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
        // 重试目标必须包含"抛错的组件自己"。只重渲染外层包装组件是不够的：
        // 包装组件再次渲染时会产出同一个 React element（例如 lazy 元素或
        // Outlet 渲染出的路由元素），Vue patch 因 props/children 未变化而不会
        // 重新执行被挂起组件的 render，该组件就永远停在 null 占位上。
        const retryInstances: VuactComponentInternalInstance[] = [];
        if (retryInstance) {
          retryInstances.push(retryInstance);
        }
        if (
          !errorInstance._$shouldDestroy &&
          errorInstance !== retryInstance &&
          ((errorInstance as VuactComponentInternalInstance)
            ._$vuactInternalInstance ||
            (errorInstance as any)._$forceUpdate)
        ) {
          retryInstances.push(errorInstance);
        }
        if (retryInstances.length || errorInstance._$shouldDestroy) {
          finishCallbacks.push(() => {
            if (errorInstance._$shouldDestroy) {
              errorInstance.vnode.key = Symbol();
            }

            for (const target of retryInstances) {
              const targetInternalInstance = (
                target as VuactComponentInternalInstance
              )._$vuactInternalInstance;
              const targetForceUpdate = (target as any)._$forceUpdate;
              if (targetInternalInstance) {
                targetInternalInstance.dirty = true;
                targetInternalInstance.force = true;
                targetInternalInstance.enqueueUpdate();
              } else if (targetForceUpdate) {
                targetForceUpdate();
              }
            }
          });
        }
      }

      const onFinish = () => {
        if (unmounted) {
          return;
        }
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
            ssrSuspenseState.streaming &&
            ssrSuspenseState.boundaryCache
          ) {
            const cache = ssrSuspenseState.boundaryCache;
            const entry = cache.get(id);
            const phase = ssrSuspenseState.streamPhase;
            const renderCachedFallback = () => {
              if (entry?.fallbackHtml !== undefined) {
                return createStaticVNode(entry.fallbackHtml, 1);
              }
              return [
                createCommentVNode('$F:' + id),
                elementToVNode(
                  props.fallback,
                  renderContext,
                  config,
                  fallbackVTState
                ),
                createCommentVNode('/$F:' + id),
              ];
            };
            if (!entry && phase !== 'discover') {
              const res = renderContentSlot();
              return unwrapSuspenseChildren(res);
            }
            if (phase === 'discover') {
              if (entry?.status === 'resolved' && entry.html !== undefined) {
                return createStaticVNode(entry.html, 1);
              }
              if (entry?.status === 'errored') {
                return null;
              }
              if (entry?.status === 'pending' && !entry.retry) {
                return null;
              }
              if (ssrListContext) {
                let cursor: SSRSuspenseListInfo | undefined = ssrListContext;
                let hasTogetherAncestor = false;
                while (cursor) {
                  if (cursor.revealOrder === 'together') {
                    hasTogetherAncestor = true;
                    break;
                  }
                  cursor = cursor.parent;
                }
                if (
                  hasTogetherAncestor &&
                  ssrSuspenseState.boundaryCache?.get(id)?.fallbackHtml ===
                    undefined &&
                  !ssrSuspenseState.togetherFallbackQueued?.has(id)
                ) {
                  if (!ssrSuspenseState.togetherFallbackQueued) {
                    ssrSuspenseState.togetherFallbackQueued = new Set();
                  }
                  if (!ssrSuspenseState.togetherFallbackQueue) {
                    ssrSuspenseState.togetherFallbackQueue = [];
                  }
                  ssrSuspenseState.togetherFallbackQueued.add(id);
                  ssrSuspenseState.togetherFallbackQueue.push({
                    id,
                    fallback: elementToVNode(
                      props.fallback,
                      renderContext,
                      config,
                      fallbackVTState
                    ),
                  });
                }
              }
              const res = renderContentSlot();
              const children = unwrapSuspenseChildren(res);
              return [
                createCommentVNode('$I:' + id),
                children,
                createCommentVNode('/$I:' + id),
              ];
            }
            const revealed = ssrSuspenseState.revealedBoundaries?.has(id);
            if (
              entry?.status === 'resolved' &&
              entry.html !== undefined &&
              revealed
            ) {
              const content = createStaticVNode(entry.html, 1);
              let contentNode: any = content;
              if (!props.noFallback && id >= 0) {
                contentNode = [
                  createCommentVNode('$'),
                  content,
                  createCommentVNode('/$'),
                ];
              }
              if (
                phase === 'shell' &&
                ssrListContext?.revealOrder === 'together' &&
                entry.fallbackHtml === undefined
              ) {
                return [
                  contentNode,
                  createCommentVNode('$L:' + id),
                  elementToVNode(
                    props.fallback,
                    renderContext,
                    config,
                    fallbackVTState
                  ),
                  createCommentVNode('/$L:' + id),
                ];
              }
              return contentNode;
            }
            const fallback = renderCachedFallback();
            if (
              phase === 'shell' &&
              (entry?.status === 'pending' || entry?.status === 'resolved')
            ) {
              return [
                createCommentVNode('$?B:' + id),
                createVNode('template', { id: 'B:' + id }),
                fallback,
                createCommentVNode('/$'),
              ];
            }
            return fallback;
          }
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
          if (id >= 0 && !props.noFallback) {
            if (
              ssrSuspenseState.wasPending?.has(id) &&
              ssrSuspenseState.streaming
            ) {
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
        const suspenseChildren = [
          syncComponentVNodeEl(
            createVNode(KeepAlive, null, () =>
              syncComponentVNodeEl(
                createVNode(
                  KeepAliveRoot,
                  { onReady: () => (hasContent = true) },
                  slots.default
                )
              )
            )
          ),
          undefined,
        ];
        return config?.isSSR
          ? suspenseChildren
          : createAnchorlessFragment(suspenseChildren);
      }
      if (props.noFallback) {
        // 在 VuactRootComponent 中使用
        suspended.value;
        try {
          const res = slots.default?.();
          if (Array.isArray(res) && res.length === 1) {
            return res[0];
          }
          if (!config?.isSSR && Array.isArray(res)) {
            return createAnchorlessFragment(res);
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
        const suspenseChildren = [
          syncComponentVNodeEl(
            createVNode(
              KeepAlive,
              null,
              suspended.value
                ? undefined
                : () =>
                    syncComponentVNodeEl(
                      createVNode(
                        KeepAliveRoot,
                        { onReady: () => (hasContent = true) },
                        slots.default
                      )
                    )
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
        return config?.isSSR
          ? suspenseChildren
          : createAnchorlessFragment(suspenseChildren);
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
      const suspenseChildren = [
        syncComponentVNodeEl(
          createVNode(
            KeepAlive,
            null,
            suspended.value || blockingResource
              ? undefined
              : () =>
                  syncComponentVNodeEl(
                    createVNode(
                      KeepAliveRoot,
                      { onReady: () => (hasContent = true) },
                      () => contentChildren
                    )
                  )
          )
        ),
        suspended.value || blockingResource
          ? elementToVNode(props.fallback, renderContext, config)
          : undefined,
      ];
      return config?.isSSR
        ? suspenseChildren
        : createAnchorlessFragment(suspenseChildren);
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
    const config = useConfig();
    onMounted(() => props.onReady?.());
    return () => {
      // TODO elementToVnode 中 resolveThenable 发生错误处理
      const result = slots.default?.();
      if (!config?.isSSR && Array.isArray(result)) {
        return createAnchorlessFragment(result);
      }
      return result;
    };
  },
});

const SuspenseListFallbackLogger = defineComponent({
  name: 'SuspenseListFallbackLogger',
  setup() {
    const config = useConfig();
    const state = (config as any)?.__vuactSSRSuspenseState as any;
    return () => {
      const queue = state?.togetherFallbackQueue as
        | { id: number; fallback: any }[]
        | undefined;
      if (!queue || queue.length === 0) {
        return null;
      }
      const entries = queue.splice(0, queue.length);
      const nodes: any[] = [];
      for (const entry of entries) {
        nodes.push(
          createCommentVNode('$F:' + entry.id),
          entry.fallback,
          createCommentVNode('/$F:' + entry.id)
        );
      }
      return nodes;
    };
  },
});

const VSuspenseList = defineComponent({
  name: 'SuspenseList',
  props: {
    revealOrder: {
      type: String,
      default: 'forwards',
    },
    tail: {
      type: String,
      default: 'hidden',
    },
  },
  setup(props, { slots }) {
    const config = useConfig();
    const state = (config as any)?.__vuactSSRSuspenseState as any;
    let listInfo: SSRSuspenseListInfo | undefined;
    if (config?.isSSR && state?.streaming) {
      const parent = inject(SSR_SUSPENSE_LIST_CONTEXT, undefined) as
        | SSRSuspenseListInfo
        | undefined;
      const id = state.suspenseListCounter ?? 0;
      state.suspenseListCounter = id + 1;
      listInfo = {
        id,
        revealOrder: props.revealOrder || 'forwards',
        tail: props.tail || 'hidden',
        parent,
        items: [],
      };
      if (!state.suspenseLists) {
        state.suspenseLists = new Map();
      }
      state.suspenseLists.set(id, listInfo);
      if (parent) {
        parent.items.push({ kind: 'list', list: listInfo });
      } else {
        if (!state.rootSuspenseLists) {
          state.rootSuspenseLists = [];
        }
        state.rootSuspenseLists.push(listInfo);
      }
      provide(SSR_SUSPENSE_LIST_CONTEXT, listInfo);
    }
    return () => {
      const result = slots.default?.();
      let children = unwrapSuspenseChildren(result);
      const isBackwards = listInfo?.revealOrder === 'backwards';
      const isLegacy = listInfo?.revealOrder === 'unstable_legacy-backwards';
      const ssrState = (config as any)?.__vuactSSRSuspenseState;
      if (
        config?.isSSR &&
        listInfo &&
        ssrState?.streaming &&
        isLegacy &&
        Array.isArray(children)
      ) {
        children = [...children].reverse();
      }
      if (
        config?.isSSR &&
        listInfo &&
        ssrState?.streaming &&
        ssrState?.streamPhase !== 'discover' &&
        (isBackwards || isLegacy) &&
        Array.isArray(children)
      ) {
        const listId = listInfo.id;
        return children.flatMap((child, index) => [
          createCommentVNode(`$SL:${listId}:${index}`),
          child,
          createCommentVNode(`/$SL:${listId}:${index}`),
        ]);
      }
      if (
        config?.isSSR &&
        listInfo &&
        ssrState?.streaming &&
        ssrState?.streamPhase === 'discover' &&
        !listInfo.parent
      ) {
        const logger = createVNode(SuspenseListFallbackLogger);
        return Array.isArray(children)
          ? [...children, logger]
          : children == null
            ? logger
            : [children, logger];
      }
      if (!config?.isSSR && Array.isArray(children)) {
        return createAnchorlessFragment(children);
      }
      return children;
    };
  },
});

const VuactSuspenseList = VSuspenseList;
const SuspenseList = vueToReact(VSuspenseList) as any;

/**
 * 可以 vue 中使用的 React Suspense
 */
const VuactSuspense = VSuspense;

export { VuactSuspense, VuactSuspenseList, Suspense, SuspenseList };
