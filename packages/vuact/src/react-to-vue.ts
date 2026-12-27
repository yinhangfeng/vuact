import {
  callWithErrorHandling,
  computed,
  createVNode,
  defineComponent,
  ErrorCodes,
  getCurrentInstance,
  inject,
  nextTick,
  onBeforeMount,
  onBeforeUnmount,
  onBeforeUpdate,
  onErrorCaptured,
  onMounted,
  onUpdated,
  ReactiveEffect,
  shallowRef,
  triggerRef,
  Fragment as VFragment,
} from 'vue';
import { isReactClassComponent } from './utils/react';
import {
  installSyncUpdatedRunPatch,
  removePendingMountInstance,
  setPendingMountInstance,
} from './sync-updated';
import { isContext, useGlobalContext } from './context';
import type {
  VuactComponentInternalInstance,
  VuactComponentTypeInner,
  VuactElement,
  VuactReactComponentType,
  ToVuactDefineComponent,
  ToVuactDefineComponentWithOptions,
  ThenableErrorExtra,
  VuactInternalClassInstance,
  VuactInternalFunctionInstance,
} from './types';
import {
  componentToElement,
  type SlotTransformConfig,
  type VuePropsTransformConfig,
} from './vnode-to-element';
import type { VueInteropConfig } from './vue-interop';
import { elementToVNode, shouldTrackMemoReuse } from './element-to-vnode';
import { isSuspendedEffect } from './vue-effect-flags';
import { createAnchorlessFragment } from './anchorless-fragment';
import {
  useRenderContext,
  currentRenderingInstance,
  setCurrentRenderingInstance,
} from './render-context';
import { runCommitPhaseJobs } from './hooks';
import { setupClassInternalInstance } from './class-internal-instance';
import { setupFunctionInternalInstance } from './function-internal-instance';
import { fixExternalDomModification } from './fix-external-dom-modification';
import { useConfig as _useConfig, type VuactConfig } from './config';
import { EMPTY_OBJ } from './constants';
import { injectActivityHidden } from './activity';
import {
  SSRViewTransitionContextKey,
  getVNodeSSRVTState,
  withActiveSSRVTState,
} from './ssr-view-transition';
import {
  getComponentStackFromVueInstance,
  getRootOptionsFromVueInstance,
} from './error-info';
import { isThenable } from './thenable';
import { REACT_CONSUMER_TYPE, REACT_FORWARD_REF_TYPE } from './symbols';
import {
  beginComponentIdRender,
  emptyTreeContext,
  endComponentIdRender,
  getComponentIdRenderState,
  isHydratingIds,
  pushTreeContext,
  withTreeContext,
} from './id-context';

const normalizedForwardRefCache = new WeakMap<
  object,
  VuactReactComponentType
>();

export interface ReactToVueOptions {
  useConfig?: () => VuactConfig;
  slotsTransformConfig?: Record<string, SlotTransformConfig>;
  vuePropsTransformConfig?: VuePropsTransformConfig;
  vueInterop?: VueInteropConfig;
}

export type R2VOptions = ReactToVueOptions;

/**
 * react 组件转为 vue 组件
 */
export function reactToVue<C extends VuactReactComponentType>(
  componentType: C
): ToVuactDefineComponent<C>;
export function reactToVue<C extends VuactReactComponentType, const O>(
  componentType: C,
  options: O & ReactToVueOptions
): ToVuactDefineComponentWithOptions<C, O>;
export function reactToVue<C extends VuactReactComponentType>(
  componentType: C,
  options?: ReactToVueOptions
): ToVuactDefineComponent<C> {
  const originalComponentType = componentType;
  let resolvedOptions = options as ReactToVueOptions | undefined;
  let componentTypeExtra = componentType as C &
    VuactComponentTypeInner & {
      name?: string;
      displayName?: string;
      contextType?: any;
      contextTypes?: Record<string, any> | undefined;
    };
  if (
    (componentTypeExtra as any).$$typeof === REACT_FORWARD_REF_TYPE &&
    typeof componentTypeExtra !== 'function' &&
    typeof (componentTypeExtra as any).render === 'function'
  ) {
    let normalizedComponent = normalizedForwardRefCache.get(
      componentTypeExtra as object
    );
    if (!normalizedComponent) {
      const forwardRefComponent = componentTypeExtra as any;
      normalizedComponent = Object.assign(function ForwardedComponent(
        this: VuactInternalFunctionInstance,
        props: any
      ) {
        return forwardRefComponent.render(props, this.element?.ref);
      }, forwardRefComponent) as VuactReactComponentType;
      normalizedForwardRefCache.set(
        componentTypeExtra as object,
        normalizedComponent
      );
    }
    componentType = normalizedComponent as C;
    componentTypeExtra = componentType as typeof componentTypeExtra;
  }
  if (!resolvedOptions) {
    if (componentTypeExtra._$vue_component) {
      return componentTypeExtra._$vue_component;
    }
    resolvedOptions = EMPTY_OBJ as ReactToVueOptions;
  }

  const isClassComponent = isReactClassComponent(componentType);
  const extendsReactComponent =
    isClassComponent &&
    (!!(componentType as any).prototype?.isReactComponent ||
      (componentType as any).$$typeof === REACT_CONSUMER_TYPE);
  const setupInternalInstance = isClassComponent
    ? setupClassInternalInstance
    : setupFunctionInternalInstance;
  const useConfig = resolvedOptions.useConfig ?? _useConfig;

  const component = defineComponent({
    name: componentTypeExtra.displayName ?? componentTypeExtra.name,
    inheritAttrs: false,
    setup(_, { attrs, slots, expose }) {
      const vInstance = getCurrentInstance() as VuactComponentInternalInstance;
      const renderContext = useRenderContext();
      const config = useConfig();
      const injectedVTState = inject(SSRViewTransitionContextKey, undefined);
      const ssrVTState = config.isSSR
        ? (getVNodeSSRVTState(vInstance.vnode) ?? injectedVTState)
        : undefined;
      if (config.isSSR && isClassComponent && !extendsReactComponent) {
        const componentName =
          componentTypeExtra.displayName ??
          componentTypeExtra.name ??
          'Unknown';
        if (__DEV__) {
          console.error(
            `The <${componentName} /> component appears to have a render method, ` +
              "but doesn't extend React.Component. This is likely to cause errors. " +
              `Change ${componentName} to extend React.Component instead.`
          );
        }
        throw new TypeError(
          `Class constructor ${componentName} cannot be invoked without 'new'`
        );
      }
      const activityHidden = injectActivityHidden();

      const updateRef = shallowRef(0);
      function enqueueUpdate() {
        const effect = vInstance.effect;
        if (
          effect &&
          !effect.dirty &&
          currentRenderingInstance !== internalInstance
        ) {
          triggerRef(updateRef);
          // effect.trigger();
        }
      }

      // attrs 中 有 $element 说明是 react 调用
      const hasElementProp = '$element' in vInstance.attrs;

      const renderEffect = new ReactiveEffect(render);
      // @private ReactiveEffect 是 Vue 内部 api，调度钩子在 3.5 → 3.6 变过一次：
      //   3.5：trigger() 里调 this.scheduler()
      //   3.6：propagate → batch → notifyBuffer → notify()，默认实现为
      //        `if (!(flags & PAUSED) && this.dirty) this.run()`
      // 两个钩子都装，各管一个版本：3.6 的 ReactiveEffect 类不再读 scheduler
      // （只有 effect() 工厂读），scheduler 那一行对 3.6 是 no-op，对 3.5 有效。
      // 细节与升级检查清单见 docs/vue-reactivity-internals.md
      // `scheduler` / `notify` 都不在 3.5 的 ReactiveEffect 公开类型里（3.5 无 notify），
      // 按结构赋值，避免「装 3.5 时 typecheck 红」
      const effectHooks = renderEffect as unknown as {
        scheduler?: () => void;
        notify?: () => void;
      };
      effectHooks.scheduler = enqueueUpdate;
      effectHooks.notify = () => {
        // 覆盖 notify 后要自己处理 PAUSED/STOP（3.6 默认实现里有 PAUSED 判断），
        // 否则组件被暂停或已卸载时还会往更新队列里塞任务
        if (!isSuspendedEffect(renderEffect)) {
          enqueueUpdate();
        }
      };

      const internalInstance = {
        componentType,
        enqueueUpdate: enqueueUpdate,
        dirty: true,
        mounted: false,
        vInstance: vInstance,
        globalContext: useGlobalContext(),
        activityHidden,
        renderEffect,
        renderContext,
      } as unknown as VuactInternalClassInstance &
        VuactInternalFunctionInstance;
      vInstance._$vuactInternalInstance = internalInstance;
      let lastRenderError = false;
      // enableSyncUpdated 用：wrapper 是否已装上 / 同步 updated 是否真的跑过
      // （决定 render() 里的退化兜底要不要挂）
      let syncUpdatedInstalled = false;
      let syncUpdatedRan = false;
      let syncUpdatedFallbackScheduled = false;
      let destroyed = false;

      if (isContext(componentTypeExtra.contextType)) {
        internalInstance.contextRef =
          internalInstance.globalContext.providers[
            componentTypeExtra.contextType._id
          ] ?? componentTypeExtra.contextType._defaultValueProvider;
      } else if (
        componentTypeExtra.contextType != null &&
        typeof componentTypeExtra.contextType === 'object'
      ) {
        internalInstance.contextRef = { value: undefined };
      } else if (componentTypeExtra.contextTypes) {
        internalInstance.contextRef = computed(() => {
          const context = internalInstance.globalContext.context?.value;
          const componentContext: Record<string, any> = {};
          if (context) {
            for (const key of Object.keys(componentTypeExtra.contextTypes)) {
              componentContext[key] = context[key];
            }
          }
          return componentContext;
        });
      } else {
        internalInstance.contextRef = { value: {} };
      }

      setupInternalInstance(internalInstance);

      // elementRef 触发计算的时机
      // 1. attrs 改变
      // 2. 被 immediate slot trigger
      // TODO 有可能组件没有传 props，但 slots 变了，此时 elementRef 不会重新计算
      const elementRef = computed(() => {
        // 存在 $element 代表组件由 react 调用
        let element = attrs.$element as VuactElement;
        if (!element) {
          // 使用 vueInstance.attrs 不使用 attrsProxy 避免不必要的 track 开销
          // 已经调用过 attrs.$element，attrs 的任何改变都会导致 computed 重新计算，所以这里可以不需要使用 attrsProxy
          element = componentToElement(
            componentType,
            vInstance.attrs,
            slots,
            internalInstance.imperativeHandleRef,
            resolvedOptions.slotsTransformConfig,
            resolvedOptions.vuePropsTransformConfig,
            resolvedOptions.vueInterop
          );
        }

        return element;
      });

      // 构造函数报错(比如 Lazy)会导致当前 vue 组件没有 render 函数，报出不符合预期的 warning，所以放到 beforeMount 中 throw
      let initError: any;
      if (isClassComponent) {
        try {
          internalInstance.init!(elementRef.value);
        } catch (err) {
          // 组件初始化失败，标记组件无效，如果存在 Suspense active 时需要重新初始化
          initError = err;
          onError(err, true);
        }
      }

      function beforeUpdate() {
        if (__DEV__) {
          (globalThis as any).__VUACT_BENCH_RECORD__?.(
            'reactToVue.beforeUpdate'
          );
          const __mode = (globalThis as any).__VUACT_BENCH_BAILOUT__;
          // 模式 'full'：renderSkipped=true，让 render 闭包直接返回旧 subTree
          //   → 量化整条 wrapper update 路径开销
          // 模式 'beforeUpdate-only'：仅跳过 internalInstance.beforeUpdate(...)，
          //   render/Vue patch 仍正常进行 → 量化 beforeUpdate 自身开销
          if (__mode === 'full') {
            internalInstance.renderSkipped = true;
            internalInstance.force = false;
            return;
          }
          if (__mode === 'beforeUpdate-only') {
            // 仍需要 elementRef.value，否则 wrapper 收不到新 element
            internalInstance.element = elementRef.value;
            internalInstance.renderSkipped = false;
            internalInstance.force = false;
            return;
          }
          // 分段计时：elementRef computed 重计算 vs internalInstance.beforeUpdate
          const __t0 = performance.now();
          const __el = hasElementProp
            ? (vInstance.attrs.$element as VuactElement)
            : elementRef.value;
          const __t1 = performance.now();
          if (hasElementProp) {
            (globalThis as any).__VUACT_BENCH_RECORD__?.(
              'reactToVue.beforeUpdate.directElement'
            );
          }
          internalInstance.renderSkipped = false;
          internalInstance.beforeUpdate(__el);
          internalInstance.force = false;
          const __t2 = performance.now();
          (globalThis as any).__VUACT_BENCH_RECORD__?.(
            'reactToVue.beforeUpdate.elementRef',
            __t1 - __t0
          );
          (globalThis as any).__VUACT_BENCH_RECORD__?.(
            'reactToVue.beforeUpdate.internal',
            __t2 - __t1
          );
          return;
        }
        internalInstance.renderSkipped = false;
        internalInstance.beforeUpdate(elementRef.value);
        internalInstance.force = false;
      }

      function render() {
        const installSyncUpdated = internalInstance.installSyncUpdated;
        if (installSyncUpdated && !syncUpdatedInstalled) {
          // 走到这里说明挂载那次 run 之前没把 wrapper 装上（待挂载登记没命中，
          // 或者 vue 改了 effect 的创建时机）。这次挂载的同步 updated 已经丢了，
          // 补装 wrapper 让后续更新走同步，同时把这次挂载的尾部（mounted 标记、
          // didMount、useEffect / useLayoutEffect 初始回调、ref attach）退化到
          // microtask 执行 —— 否则它会整块消失而且不报错。
          // 正常路径上 syncUpdatedInstalled 在首轮 run 前就是 true，不会进这里。
          installSyncUpdated();
          if (!syncUpdatedFallbackScheduled) {
            syncUpdatedFallbackScheduled = true;
            if (__DEV__) {
              console.error(
                'vuact: enableSyncUpdated 没能在挂载前装上 effect wrapper，本次挂载退化为异步 updated'
              );
            }
            nextTick(() => {
              // 已经跑过同步路径、或者实例在挂载中途被卸载了，都不补
              if (!syncUpdatedRan && !destroyed) {
                asyncUpdated();
              }
            });
          }
        }
        // 在 render 内 track 的 reactive 会在更新时跳过 shouldComponentUpdate
        // track context
        // 按 react 规范，provider context 改变需要跳过 scu，所以放在这里 track
        if (componentTypeExtra.contextType) {
          internalInstance.contextRef.value;
        }
        if (activityHidden) {
          activityHidden.value;
        }
        return internalInstance.render();
      }

      function syncUpdated() {
        internalInstance.updated(true);
        renderContext.commitQueue.push(commit);
      }

      function asyncUpdated() {
        if (!lastRenderError) {
          internalInstance.updated(false);
          commit();
        }
      }

      function commit() {
        internalInstance.mounted = true;
        internalInstance.commit();
      }
      commit.instance = internalInstance;
      commit.vInstance = vInstance;

      function unmount() {
        destroyed = true;
        // 挂载失败的实例（setup 成功但 mount 阶段抛错）不会再 run，登记要摘掉，
        // 否则登记表会一直持有它
        removePendingMountInstance(internalInstance);
        internalInstance.beforeUnmount();
        internalInstance.mounted = false;
        internalInstance.element = undefined;

        // if (!renderContext.currentUnmountRootInstance) {
        //   renderContext.currentUnmountRootInstance = internalInstance;
        // }
        // try {
        //   internalInstance.beforeUnmount();
        //   internalInstance.mounted = false;
        //   internalInstance.element = undefined;

        //   if (renderContext.currentUnmountRootInstance === internalInstance) {
        //     renderContext.currentUnmountRootInstance = undefined;

        //     const unmountQueue = renderContext.unmountQueue;
        //     if (unmountQueue.length) {
        //       renderContext.unmountQueue = [];
        //       for (const job of unmountQueue) {
        //         callWithErrorHandling(
        //           job,
        //           job.vInstance,
        //           ErrorCodes.RENDER_FUNCTION
        //         );
        //       }
        //     }
        //   }
        // } finally {
        //   if (renderContext.currentUnmountRootInstance === internalInstance) {
        //     renderContext.currentUnmountRootInstance = undefined;
        //     renderContext.unmountQueue.length = 0;
        //   }
        // }
      }

      /**
       * @returns 该错误是否有可能恢复
       */
      function onError(error: any, destroy: boolean) {
        vInstance._$shouldDestroy = destroy;
        if (isThenable(error)) {
          (error as ThenableErrorExtra)._$vInstance = vInstance;
          return !destroy;
        }
        return false;
      }

      if (config.isSSR) {
        if (initError !== undefined) {
          throw initError;
        }
        beforeUpdate();
      } else {
        if (initError !== undefined) {
          onBeforeMount(() => {
            throw initError;
          });

          return () => {};
        }

        onBeforeMount(beforeUpdate);
      }

      onBeforeUpdate(beforeUpdate);
      onBeforeUnmount(unmount);
      if (internalInstance.errorCaptured) {
        onErrorCaptured((error, exposedInstance, info) => {
          const result = internalInstance.errorCaptured!(
            error,
            exposedInstance,
            info
          );
          if (result === false) {
            const rootOptions = getRootOptionsFromVueInstance(vInstance);
            rootOptions?.onCaughtError?.(error, {
              componentStack: getComponentStackFromVueInstance(exposedInstance),
            });
          }
          return result;
        });
      }

      if (config.enableSyncUpdated) {
        // 注意：不能把 vInstance.effect 改成访问器。vue 组件实例在创建时就带 effect 字段，
        // 把已有 data 属性重定义成 accessor 会让 V8 把整个实例 normalize 成字典模式，
        // 每个组件多出一个 ~1.5KB 的 PropertyArray（见 e2e 性能对比里的堆差归因）。
        // 改为由 sync-updated.ts 的 run patch 在挂载执行前拿到 vInstance.effect，再包装 effect.fn。
        if (!config.isSSR) {
          internalInstance.installSyncUpdated = () => {
            if (syncUpdatedInstalled) return;
            const effect = vInstance.effect as ReactiveEffect | null;
            // vue 在 setup 返回之后才创建 effect，挂载前调用会读到 null
            if (!effect) return;
            syncUpdatedInstalled = true;
            // 在 compoinentUpdateFn 执行结束时同步执行 updated 代替 onMounted onUpdated
            // @private vInstance.effect effect.fn 为内部 api，可能有兼容性问题
            const originComponentUpdateFn = effect.fn;
            // 3.6 的 SetupRenderEffect.fn 是原型方法、3.5 的是实例 own 属性，
            // 这里写 own 属性两种形态都能遮蔽 run() 内部的 this.fn()
            effect.fn = function vuactComponentUpdateFn(this: ReactiveEffect) {
              if (!renderContext.currentUpdateRootInstance) {
                renderContext.currentUpdateRootInstance = internalInstance;
              }
              try {
                originComponentUpdateFn.call(this);
                if (!lastRenderError) {
                  syncUpdatedRan = true;
                  syncUpdated();
                  if (
                    renderContext.currentUpdateRootInstance === internalInstance
                  ) {
                    renderContext.currentUpdateRootInstance = undefined;
                    // 排空 commit 队列期间收到的 setState 会被攒下来，排空后统一判定：
                    // 净结果与上次渲染相同就整批丢弃（React 的批量语义，见 hooks.ts）
                    runCommitPhaseJobs(renderContext, () => {
                      const beforeCommitQueue = renderContext.beforeCommitQueue;
                      if (beforeCommitQueue.length) {
                        renderContext.beforeCommitQueue = [];
                        for (const job of beforeCommitQueue) {
                          callWithErrorHandling(
                            job,
                            job.vInstance,
                            ErrorCodes.RENDER_FUNCTION
                          );
                        }
                      }

                      const commitQueue = renderContext.commitQueue;
                      if (commitQueue.length) {
                        renderContext.commitQueue = [];
                        for (const job of commitQueue) {
                          callWithErrorHandling(
                            job,
                            job.vInstance,
                            ErrorCodes.RENDER_FUNCTION
                          );
                        }
                      }
                    });
                  }
                }
              } finally {
                if (
                  renderContext.currentUpdateRootInstance === internalInstance
                ) {
                  renderContext.currentUpdateRootInstance = undefined;
                  renderContext.beforeCommitQueue.length = 0;
                  renderContext.commitQueue.length = 0;
                  renderContext.flushingCommit = false;
                  renderContext.pendingCommitStateEntries = undefined;
                }
              }
            };
          };
          // vue 在 setup 返回之后才创建 effect，这里登记待挂载实例，
          // 由 sync-updated 里的 run patch 在挂载执行前把 effect.fn 包装好
          installSyncUpdatedRunPatch();
          setPendingMountInstance(internalInstance);
        }
        // else：SSR 不创建组件 effect（instance.effect 恒为 null，见
        // ssr-no-render-effect.test.ts），登记永远不会被消费；而登记表是模块级
        // 强引用，会顺着 vInstance.parent / subTree 留住整棵页面，所以服务端直接跳过。
        commit.instance = internalInstance;
        commit.vInstance = vInstance;
      } else {
        onMounted(asyncUpdated);
        // XXX onUpdated 是异步的，在 child.setState parent.setState 时会出现 child.render1 parnet.render1 child.render2 child.updated1 child.updated2
        onUpdated(asyncUpdated);
      }

      const exposed = isClassComponent
        ? {
            instance: (internalInstance as VuactInternalClassInstance)
              .publicInstance,
            internalInstance,
          }
        : {
            get instance() {
              return internalInstance.imperativeHandle;
            },
            internalInstance,
          };
      expose(exposed);

      return () => {
        updateRef.value;
        lastRenderError = false;
        // track immediate slot trigger
        if (!hasElementProp) {
          elementRef.value;
        }

        internalInstance.beforeRender?.();

        if (internalInstance.renderSkipped) {
          if (__DEV__) {
            (globalThis as any).__VUACT_BENCH_RECORD__?.(
              'reactToVue.renderSkipped'
            );
            (globalThis as any).__VUACT_BENCH_RECORD__?.(
              'reactToVue.skipRender.calls'
            );
          }
          internalInstance.skipRender?.();
          internalInstance.dirty = false;
          // shouldComponentUpdate 为 false 的情况
          // 返回之前的 renderResult 可以让 vue 组件不更新
          return vInstance.subTree;
        }

        const componentTreeContext =
          (vInstance.vnode as any).__vuactTreeContext ?? emptyTreeContext;
        const idScope = beginComponentIdRender(
          config.isSSR ? 'server' : isHydratingIds() ? 'hydrate' : 'client',
          componentTreeContext
        );
        setCurrentRenderingInstance(internalInstance);
        let result: any;
        try {
          const renderComponentAndChildren = () => {
            // 与查缓存用的是同一个判定，SSR / hydration 下不再白轮换
            if (shouldTrackMemoReuse(config)) {
              // 每轮转换轮换一次 memo vnode 缓存：本轮没有再出现的条目随 prev
              // 一起被丢弃，因此不需要额外清理，也不会持有已卸载的子树
              internalInstance.memoVNodeReusePrev =
                internalInstance.memoVNodeReuseCur;
              internalInstance.memoVNodeReuseCur = undefined;
            }
            const rendered = renderEffect.run();
            const idState = getComponentIdRenderState(idScope);
            const childTreeContext =
              idState.localIdCounter > 0
                ? pushTreeContext(componentTreeContext, 1, 0)
                : componentTreeContext;
            return withTreeContext(childTreeContext, () => {
              const converted = elementToVNode(rendered, renderContext, config);
              if (!config.isSSR && Array.isArray(converted)) {
                return createAnchorlessFragment(converted);
              }
              return converted;
            });
          };
          if (config.isSSR) {
            result = withActiveSSRVTState(
              ssrVTState,
              renderComponentAndChildren
            );
          } else {
            result = renderComponentAndChildren();
          }
        } catch (err) {
          lastRenderError = true;
          internalInstance.renderError();
          // subTree 为空代表首次渲染，首次渲染失败直接丢弃
          if (onError(err, vInstance.subTree == null)) {
            callWithErrorHandling(
              () => {
                throw err;
              },
              vInstance,
              ErrorCodes.RENDER_FUNCTION
            );
            // 对于 thenable 错误有可能被 suspense 恢复，只需要丢弃本次渲染结果，仍旧返回上次的 subTree
            return vInstance.subTree;
          }
          throw err;
        } finally {
          setCurrentRenderingInstance(undefined);
          endComponentIdRender(idScope);
        }

        internalInstance.afterRender();

        if (Array.isArray(result)) {
          // vue 内部 normalizeVNode 对 render 返回数组的情况会包裹 Fragment，直接在外部处理可以避免不必要的数组拷贝
          result = createVNode(VFragment, null, result);
        }

        if (config.fixExternalDomModification) {
          fixExternalDomModification(vInstance, result);
        }

        // TODO vue render 从返回 A 变为 [A, B] 或者 [A, B] 变为 A 时，会触发 A 的 unmount 再 mount
        // 因为 normalizeVNode 中对 array 会包裹一层 Fragment
        // 可以统一返回 array 解决该问题，但是会导致多一层 Fragment
        return result;
      };
    },
  }) as any;
  component._$origin_react_component = originalComponentType;
  if (resolvedOptions === EMPTY_OBJ) {
    componentTypeExtra._$vue_component = component;
  }
  return component;
}
