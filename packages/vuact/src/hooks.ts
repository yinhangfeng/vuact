import { REACT_MEMO_CACHE_SENTINEL, REACT_RECOVERABLE_TYPE } from './symbols';
import {
  callWithErrorHandling,
  ErrorCodes,
  callWithAsyncErrorHandling,
} from 'vue';
import type {
  Reducer,
  EffectCallback,
  Ref,
  DependencyList,
  RefObject,
  Context,
  SetStateAction,
  Dispatch,
  Usable,
} from 'react';
import type React from 'react';
import type { VuactContext, VuactInternalFunctionInstance } from './types';
import { generateUseId, recordUseIdHook } from './id-context';
import type { RenderContext } from './render-context';
import {
  currentRenderingInstance,
  setCurrentRenderingInstance,
} from './render-context';
import {
  cancelEffectCallback,
  flushJobs,
  scheduleEffectCallback,
} from './scheduler';
import { setRef } from './ref';
import { createVueCompatRef } from './ref-object';
import {
  startTransitionWithCallback,
  addTransitionEndCallback,
  markTransitionUpdate,
  _isInTransition,
} from './transition';
import { isThenable, resolveThenable } from './thenable';
import { isContext, readContext } from './context';

export enum HookType {
  State,
  Reducer,
  Effect,
  LayoutEffect,
  Memo,
  Callback,
  Id,
  Ref,
  DeferredValue,
  Transition,
  Optimistic,
  ActionState,
  EffectEvent,
  MemoCache,
}

export type Hook =
  | StateHook
  | ReducerHook
  | EffectHook
  | LayoutEffectHook
  | MemoHook
  | CallbackHook
  | IdHook
  | RefHook
  | DeferredValueHook
  | TransitionHook
  | OptimisticHook
  | ActionStateHook
  | EffectEventHook
  | MemoCacheHook;

export interface BaseHook<T extends HookType = HookType> {
  type: T;
  onRerender?(): void;
  onRenderError?(): void;
  onUpdated?(): void;
}

export type Effect = () => void | Cleanup;
export type Cleanup = () => void;

export interface BaseReducerHook<
  T extends HookType = HookType,
  Action = any,
> extends BaseHook<T> {
  value: any;
  nextValue?: any;
  pendingActions: Action[];
  pendingActionIndex: number;
  pendingTransition?: boolean;
  /** commit 阶段批到的 action（见 batchCommitPhaseState） */
  pendingCommitActions?: Action[];
}

export interface StateHook<State = any> extends BaseReducerHook<
  HookType.State,
  SetStateAction<State>
> {
  value: [State, Dispatch<SetStateAction<State>>];
  nextValue?: [State, Dispatch<SetStateAction<State>>];
}

export interface ReducerHook<State = any, Action = any> extends BaseReducerHook<
  HookType.Reducer,
  Action
> {
  value: [State, Dispatch<Action>];
  nextValue?: [State, Dispatch<Action>];
  reducer: Reducer<State, Action>;
}

export interface BaseEffectHook<
  T extends HookType = HookType,
> extends BaseHook<T> {
  value?: Effect;
  cleanup?: Cleanup | void;
  deps?: DependencyList;
  pendingDeps?: DependencyList;
  activityHidden?: boolean;
}

export interface EffectHook extends BaseEffectHook<HookType.Effect> {}

export interface LayoutEffectHook extends BaseEffectHook<HookType.LayoutEffect> {}

export interface MemoHook<T = any> extends BaseHook<HookType.Memo> {
  value: T;
  deps?: DependencyList;
}

export interface CallbackHook<
  T extends Function = Function,
> extends BaseHook<HookType.Callback> {
  value: T;
  deps?: DependencyList;
}

export interface IdHook extends BaseHook<HookType.Id> {
  value?: string;
}

export interface RefHook<T = any> extends BaseHook<HookType.Ref> {
  value?: RefObject<T>;
}

export interface DeferredValueHook<
  T = any,
> extends BaseHook<HookType.DeferredValue> {
  value?: T;
  timer?: any;
  mounted: boolean;
}

export interface TransitionHook extends BaseHook<HookType.Transition> {
  value: [boolean, React.TransitionStartFunction];
}

export interface OptimisticHook<
  State = any,
  Action = any,
> extends BaseHook<HookType.Optimistic> {
  value: [State, Dispatch<Action>];
  nextValue?: [State, Dispatch<Action>];
  optimisticActions: Action[];
  reducer?: (state: State, action: Action) => State;
  dispatch: Dispatch<Action>;
}

export interface ActionStateHook<
  State = any,
  Action = any,
> extends BaseHook<HookType.ActionState> {
  value: [
    state: State,
    dispatch: (action?: Action) => void,
    isPending: boolean,
  ];
  action: (state: State, action: Action) => any;
  pendingState?: [State];
}

export interface EffectEventHook extends BaseHook<HookType.EffectEvent> {
  value?: { impl: Function };
}

export interface MemoCacheHook extends BaseHook<HookType.MemoCache> {
  value?: Array<any>;
}

function nextHook<T extends HookType>(
  type: T,
  create?: boolean
): Extract<Hook, { type: T }> | undefined {
  if (!currentRenderingInstance) {
    throw new Error(
      'Invalid hook call. Hooks can only be called inside of the body of a function component.'
    );
  }
  const index = ++(currentRenderingInstance as VuactInternalFunctionInstance)
    .currentHookIndex;
  const hooks = (currentRenderingInstance as VuactInternalFunctionInstance)
    .hooks;

  let hook: Hook | undefined;
  if (index < hooks.length) {
    hook = hooks[index];
    if (hook.type !== type) {
      throw new Error(
        'Invalid hook call. Hooks can only be called in the same order in which they were defined.'
      );
    }
  } else if (create) {
    hook = {
      type,
    } as any;
    hooks.push(hook!);
  }
  return hook as any;
}

function pushHook(hook: Hook) {
  (currentRenderingInstance as VuactInternalFunctionInstance).hooks.push(hook);
}

function baseReducerOnRenderError(this: BaseReducerHook) {
  this.nextValue = undefined;
  this.pendingActionIndex = 0;
}

/**
 * commit 批次里已经算好的目标 state。
 *
 * 用独立包装而不是直接 push 值：pendingActions 里「函数」表示 updater，「值」表示
 * 新状态，把算好的函数型 state 直接塞进去会被当成 updater 再调一次。
 */
const RESOLVED_STATE = Symbol.for('vuact.resolvedState');

interface ResolvedStateEntry {
  [RESOLVED_STATE]: true;
  value: any;
}

function resolvedState(value: any): ResolvedStateEntry {
  return { [RESOLVED_STATE]: true, value };
}

function isResolvedStateEntry(action: any): action is ResolvedStateEntry {
  return (
    action != null && (action as ResolvedStateEntry)[RESOLVED_STATE] === true
  );
}

/**
 * React 语义：commit 阶段（ref 回调、layout effect）里的 setState 会被批处理，排空
 * commit 队列后统一判定一次；整批的净结果与上次渲染相同时直接丢弃、不触发重渲染。
 *
 * 少了这一步，「ref 回调里 setState」的组件（MUI Tooltip 的 `setChildNode`）碰上每次
 * 渲染都新建函数 ref 的子组件（react-router 的 `Link` 用 `mergeRefs`）就会无限递归：
 * detach(null) 与 attach(el) 是两次 setState，中间那次 null 触发重渲染，重渲染又新建
 * ref，Vue 最终报 `Maximum recursive updates exceeded`。
 *
 * @returns 更新是否已被收进 commit 批次（true 表示调用方不用再走普通 dispatch）
 */
function batchCommitPhaseState(
  instance: VuactInternalFunctionInstance,
  hook: BaseReducerHook,
  action: any
) {
  const renderContext = instance.renderContext;
  if (!renderContext?.flushingCommit) {
    return false;
  }
  (hook.pendingCommitActions ??= []).push(action);
  if (_isInTransition && !hook.pendingTransition) {
    // transition 里的更新不能被降级成同步更新。这里必须**当场**登记 transition
    // 结束回调：等到排空 commit 队列时 transition scope 已经返回，runningCount
    // 归零，再登记就没人会调用了。
    hook.pendingTransition = true;
    addTransitionEndCallback(() => {
      hook.pendingTransition = false;
      markTransitionUpdate(instance.vInstance);
      instance.enqueueForceUpdate();
    });
  }
  const entries = (renderContext.pendingCommitStateEntries ??= []);
  if (!entries.some((entry) => entry.hook === hook)) {
    entries.push({ hook, instance });
  }
  return true;
}

/**
 * 排空 commit 队列，并就地处理「开窗」：
 * 期间收到的 setState 先攒着（见 batchCommitPhaseState），排空后统一判定一次，
 * 净结果与上次渲染相同就整批丢弃。
 */
export function runCommitPhaseJobs(
  renderContext: RenderContext,
  drainJobs: () => void
) {
  // 重入保护：嵌套排空（例如 job 里同步触发了另一棵树的 commit）只跑 job
  if (renderContext.flushingCommit) {
    drainJobs();
    return;
  }
  renderContext.flushingCommit = true;
  try {
    drainJobs();
    flushCommitPhaseStateUpdates(renderContext);
  } finally {
    renderContext.flushingCommit = false;
  }
}

/** commit 队列排空后调用：合并批到的 setState，净结果没变就丢弃整批 */
export function flushCommitPhaseStateUpdates(renderContext: RenderContext) {
  const entries = renderContext.pendingCommitStateEntries;
  renderContext.pendingCommitStateEntries = undefined;
  if (!entries?.length) {
    return;
  }
  for (const { hook, instance } of entries) {
    const actions = hook.pendingCommitActions;
    hook.pendingCommitActions = undefined;
    if (!actions?.length) {
      continue;
    }
    // React 对已卸载组件的 setState 是 no-op，这里别往死实例上塞更新
    if ((instance.vInstance as { isUnmounted?: boolean })?.isUnmounted) {
      continue;
    }
    const isReducer = hook.type === HookType.Reducer;
    const reducer = (hook as unknown as ReducerHook).reducer;
    if (hook.pendingActions.length) {
      // 已有普通待处理更新时并入其中，交给下一轮 render 一起处理（此时不做急算，
      // reducer / updater 只会被 render 跑一次）
      hook.pendingActions.push(...actions);
      instance.enqueueForceUpdate();
      continue;
    }
    const currentState = hook.nextValue ? hook.nextValue[0] : hook.value[0];
    let nextState = currentState;
    for (const action of actions) {
      const previousState = nextState;
      nextState = callWithErrorHandling(
        () =>
          isReducer
            ? reducer!(previousState, action)
            : typeof action === 'function'
              ? action(previousState)
              : action,
        instance.vInstance,
        ErrorCodes.RENDER_FUNCTION
      );
    }
    if (Object.is(nextState, currentState)) {
      continue;
    }
    // 存算好的结果而不是原始 action：reducer / updater 只跑一次
    hook.pendingActions.push(resolvedState(nextState));
    instance.enqueueForceUpdate();
  }
}

function baseReducerOnUpdated(this: StateHook) {
  if (this.nextValue) {
    this.value = this.nextValue;
    this.nextValue = undefined;
  }
  if (this.pendingActions.length && !this.pendingTransition) {
    this.pendingActions.length = 0;
    if (this.pendingActionIndex !== undefined) {
      this.pendingActionIndex = 0;
    }
  }
}

export const useState: typeof React.useState = function useState<S>(
  initialState?: S | (() => S)
): [S, Dispatch<SetStateAction<S>>] {
  let hook = nextHook(HookType.State)!;
  let value: [S, Dispatch<SetStateAction<S>>];
  if (!hook) {
    const instance = currentRenderingInstance as VuactInternalFunctionInstance;
    value = [
      typeof initialState === 'function'
        ? (initialState as () => S)()
        : initialState!,
      dispatch,
    ];
    hook = {
      type: HookType.State,
      value,
      pendingActions: [],
      pendingActionIndex: 0,
      onRenderError: baseReducerOnRenderError,
      onUpdated: baseReducerOnUpdated,
    };
    pushHook(hook);
    function dispatch(action: SetStateAction<S>) {
      if (batchCommitPhaseState(instance, hook, action)) {
        return;
      }
      if (!hook.pendingActions.length) {
        const currentState = hook.nextValue ? hook.nextValue[0] : hook.value[0];
        const nextState =
          typeof action === 'function'
            ? (action as (prevState: S) => S)(currentState)
            : action;
        if (Object.is(nextState, currentState)) {
          return;
        }
        hook.pendingActions.push(nextState);
      } else {
        hook.pendingActions.push(action);
      }
      if (_isInTransition) {
        hook.pendingTransition = true;
        addTransitionEndCallback(() => {
          hook.pendingTransition = false;
          markTransitionUpdate(instance.vInstance);
          instance.enqueueForceUpdate();
        });
      } else {
        instance.enqueueForceUpdate();
      }
    }
  } else {
    value = hook.nextValue || hook.value;
    if (
      hook.pendingActionIndex < hook.pendingActions.length &&
      !hook.pendingTransition
    ) {
      const pendingActions = hook.pendingActions;
      const length = pendingActions.length;
      let i = hook.pendingActionIndex;
      let nextState: S = value[0];
      for (; i < length; ++i) {
        const action = pendingActions[i];
        nextState = isResolvedStateEntry(action)
          ? action.value
          : typeof action === 'function'
            ? action(nextState)
            : action;
      }
      hook.pendingActionIndex = i;
      value = hook.nextValue = [nextState, value[1]];
    }
  }

  return value;
};

export const useReducer = function useReducer<S, A>(
  reducer: (prevState: S, action: A) => S,
  initialState?: any,
  init?: (arg: any) => any
) {
  let hook = nextHook(HookType.Reducer)!;
  let value: [S, Dispatch<A>] | undefined;
  if (!hook) {
    const instance = currentRenderingInstance as VuactInternalFunctionInstance;
    value = [
      init
        ? init(initialState)
        : typeof initialState === 'function'
          ? initialState()
          : initialState,
      dispatch,
    ];
    hook = {
      type: HookType.Reducer,
      value,
      pendingActions: [],
      pendingActionIndex: 0,
      reducer,
      onRenderError: baseReducerOnRenderError,
      onUpdated: baseReducerOnUpdated,
    };
    pushHook(hook);
    function dispatch(action: A) {
      if (batchCommitPhaseState(instance, hook!, action)) {
        return;
      }
      hook.pendingActions.push(action);
      if (_isInTransition) {
        hook.pendingTransition = true;
        addTransitionEndCallback(() => {
          hook.pendingTransition = false;
          markTransitionUpdate(instance.vInstance);
          instance.enqueueForceUpdate();
        });
      } else {
        instance.enqueueForceUpdate();
      }
    }
  } else {
    hook.reducer = reducer;
    value = hook.nextValue || hook.value;
    if (
      hook.pendingActionIndex < hook.pendingActions.length &&
      !hook.pendingTransition
    ) {
      const pendingActions = hook.pendingActions;
      const length = pendingActions.length;
      let i = hook.pendingActionIndex;
      let nextState = value[0];
      for (; i < length; ++i) {
        const action = pendingActions[i];
        nextState = isResolvedStateEntry(action)
          ? action.value
          : hook.reducer(nextState, action);
      }
      hook.pendingActionIndex = i;
      value = hook.nextValue = [nextState, value[1]];
    }
  }

  return value;
} as typeof React.useReducer;

function baseEffectOnRerender(this: BaseEffectHook) {
  this.pendingDeps = undefined;
}

function baseEffectOnRenderError(this: BaseEffectHook) {
  this.pendingDeps = undefined;
}

function baseEffectOnUpdated(this: BaseEffectHook) {
  if (this.pendingDeps) {
    this.deps = this.pendingDeps;
    this.pendingDeps = undefined;
  }
}

function cleanupEffectForActivity(
  hook: BaseEffectHook,
  instance: VuactInternalFunctionInstance
) {
  const cleanup = hook.cleanup;
  if (!cleanup) {
    return;
  }
  hook.cleanup = undefined;
  const previous = currentRenderingInstance;
  setCurrentRenderingInstance(undefined);
  try {
    callWithErrorHandling(
      cleanup,
      instance.vInstance,
      ErrorCodes.RENDER_FUNCTION
    );
  } catch (error) {
    console.error(error);
  } finally {
    setCurrentRenderingInstance(previous);
  }
}

function removePendingEffect<T extends BaseEffectHook>(
  effects: T[] | undefined,
  hook: T
) {
  if (!effects) {
    return;
  }
  const index = effects.indexOf(hook);
  if (index >= 0) {
    effects.splice(index, 1);
  }
}

function prepareEffectHook<
  T extends BaseEffectHook,
  K extends 'pendingEffects' | 'pendingLayoutEffects',
>(
  hook: T,
  callback: EffectCallback,
  deps: DependencyList | undefined,
  instance: VuactInternalFunctionInstance,
  pendingKey: K
): boolean {
  const hidden = !!instance.activityHidden?.value;
  const previousHidden = hook.activityHidden;
  const visibilityChanged = previousHidden !== hidden;
  hook.activityHidden = hidden;

  if (hidden) {
    if (previousHidden === false) {
      cleanupEffectForActivity(hook, instance);
    }
    removePendingEffect(instance[pendingKey] as any, hook);
    hook.value = callback;
    hook.deps = deps;
    hook.pendingDeps = undefined;
    return false;
  }

  if (visibilityChanged || depsChanged(hook.deps, deps)) {
    hook.value = callback;
    hook.pendingDeps = deps;
    return true;
  }
  return false;
}

export const useEffect: typeof React.useEffect = function useEffect(
  callback: EffectCallback,
  deps?: DependencyList
) {
  let hook = nextHook(HookType.Effect);
  if (!hook) {
    hook = {
      type: HookType.Effect,
      onRerender: baseEffectOnRerender,
      onRenderError: baseEffectOnRenderError,
      onUpdated: baseEffectOnUpdated,
    };
    pushHook(hook);
  }

  const instance = currentRenderingInstance as VuactInternalFunctionInstance;
  if (prepareEffectHook(hook, callback, deps, instance, 'pendingEffects')) {
    let pendingEffects = instance.pendingEffects;
    if (!pendingEffects) {
      pendingEffects = instance.pendingEffects = [];
    }
    pendingEffects.push(hook);
  }
};

export const useLayoutEffect: typeof React.useLayoutEffect =
  function useLayoutEffect(callback: EffectCallback, deps?: DependencyList) {
    let hook = nextHook(HookType.LayoutEffect);
    if (!hook) {
      hook = {
        type: HookType.LayoutEffect,
        onRerender: baseEffectOnRerender,
        onRenderError: baseEffectOnRenderError,
        onUpdated: baseEffectOnUpdated,
      };
      pushHook(hook);
    }

    const instance = currentRenderingInstance as VuactInternalFunctionInstance;
    if (
      prepareEffectHook(hook, callback, deps, instance, 'pendingLayoutEffects')
    ) {
      let pendingLayoutEffects = instance.pendingLayoutEffects;
      if (!pendingLayoutEffects) {
        pendingLayoutEffects = instance.pendingLayoutEffects = [];
      }
      pendingLayoutEffects.push(hook);
    }
  };

export const useRef: typeof React.useRef = function useRef<T>(
  initialValue?: T
): RefObject<T> {
  const hook = nextHook(HookType.Ref, true)!;
  let value = hook.value;
  if (!value) {
    value = hook.value = createVueCompatRef<T>(initialValue as T | null);
  }
  return value;
};

export const useImperativeHandle: typeof React.useImperativeHandle =
  function useImperativeHandle<T, R extends T>(
    ref: Ref<T> | undefined,
    init: () => R,
    deps?: DependencyList
  ) {
    useLayoutEffect(
      () => {
        if (!ref) {
          return;
        }
        const value = init();
        setRef(ref, value);
        return () => {
          setRef(ref, null);
        };
      },
      deps && deps.concat(ref)
    );
  };

export const useMemo: typeof React.useMemo = function useMemo<T>(
  factory: () => T,
  deps: DependencyList | undefined
): T {
  const hook = nextHook(HookType.Memo, true)!;
  if (depsChanged(hook.deps, deps)) {
    hook.value = factory();
    hook.deps = deps;
  }

  return hook.value;
};

export const useCallback: typeof React.useCallback = function useCallback<
  T extends Function,
>(callback: T, deps: DependencyList) {
  const hook = nextHook(HookType.Callback, true)!;
  if (depsChanged(hook.deps, deps)) {
    hook.value = callback;
    hook.deps = deps;
  }

  return hook.value as T;
};

export const useContext: typeof React.useContext = function useContext<T>(
  context: Context<T>
): T {
  return readContext(context as VuactContext<T>);
};

export const use: typeof React.use = function use<T>(usable: Usable<T>) {
  if (isThenable(usable)) {
    return resolveThenable(usable);
  } else if (
    typeof usable === 'object' &&
    usable !== null &&
    (usable as any).$$typeof === REACT_RECOVERABLE_TYPE
  ) {
    // ReactDOM.browser() returns a recoverable value. On the client the
    // browser renderer is the final renderer, so continue rendering.
    return undefined as T;
  } else if (isContext(usable)) {
    return readContext(usable as any);
  }

  throw new Error(`An unsupported type was passed to use(): ${usable as any}`);
};

export const useDebugValue: typeof React.useDebugValue = function useDebugValue<
  T,
>(value: T, format?: (value: T) => any) {
  // TODO
};

function resolveIdentifierPrefix(vInstance: any): string {
  let current = vInstance;
  while (current) {
    if (current._$vuactIdentifierPrefix) {
      return current._$vuactIdentifierPrefix;
    }
    current = current.parent;
  }
  return vInstance?.root?._$vuactIdentifierPrefix ?? '';
}

export const useId: typeof React.useId = function useId() {
  const hook = nextHook(HookType.Id, true)!;
  let value = hook.value;
  if (value === undefined) {
    const vInstance = (
      currentRenderingInstance as VuactInternalFunctionInstance
    ).vInstance as any;
    const identifierPrefix = resolveIdentifierPrefix(vInstance);
    value = hook.value = generateUseId(identifierPrefix);
  } else {
    // Keep the per-component hook count in sync so SSR/hydration knows this
    // component materializes a tree-id level even when its hook value is
    // replayed from cache.
    recordUseIdHook();
  }
  return value;
};

/**
 * This is taken from https://github.com/facebook/react/blob/main/packages/use-sync-external-store/src/useSyncExternalStoreShimClient.js#L84
 * on a high level this cuts out the warnings, ... and attempts a smaller implementation
 */
export const useSyncExternalStore: typeof React.useSyncExternalStore =
  function useSyncExternalStore<Snapshot>(
    subscribe: (onStoreChange: () => void) => () => void,
    getSnapshot: () => Snapshot,
    getServerSnapshot?: () => Snapshot
  ): Snapshot {
    const value = getSnapshot();

    const [{ inst }, forceUpdate] = useState(() => ({
      inst: { value, getSnapshot },
    }));

    useLayoutEffect(() => {
      inst.value = value;
      inst.getSnapshot = getSnapshot;

      if (checkIfSnapshotChanged<Snapshot>(inst)) {
        forceUpdate({ inst });
      }
    }, [subscribe, value, getSnapshot]);

    useEffect(() => {
      if (checkIfSnapshotChanged(inst)) {
        forceUpdate({ inst });
      }

      return subscribe(() => {
        if (checkIfSnapshotChanged(inst)) {
          forceUpdate({ inst });
        }
      });
    }, [subscribe]);

    return value;
  };

function checkIfSnapshotChanged<T>(inst: {
  value: T;
  getSnapshot: () => T;
}): boolean {
  const latestGetSnapshot = inst.getSnapshot;
  const prevValue = inst.value;
  try {
    const nextValue = latestGetSnapshot();
    return !Object.is(prevValue, nextValue);
  } catch {
    return true;
  }
}

export const useMutableSource: any = function useMutableSource() {};

export const useDeferredValue: typeof React.useDeferredValue =
  function useDeferredValue<T>(value: T, initialValue?: T): T {
    let hook = nextHook(HookType.DeferredValue)!;
    if (!hook) {
      hook = {
        type: HookType.DeferredValue,
        value: initialValue !== undefined ? initialValue : value,
        mounted: false,
      };
      pushHook(hook);
    } else if (!hook.mounted && initialValue === undefined) {
      hook.value = value;
    }

    const instance = currentRenderingInstance as VuactInternalFunctionInstance;
    useLayoutEffect(() => {
      if (!hook.mounted) {
        hook.mounted = true;
        if (Object.is(hook.value, value)) {
          return;
        }
      }
      // XXX setTimeout ?
      hook.timer = scheduleEffectCallback(() => {
        hook.timer = undefined;
        hook.value = value;
        instance.enqueueForceUpdate();
      });
      return () => {
        if (hook.timer) {
          cancelEffectCallback(hook.timer);
          hook.timer = undefined;
        }
      };
    }, [value]);

    return hook.value!;
  };

export const useTransition: typeof React.useTransition =
  function useTransition() {
    const hook = nextHook(HookType.Transition, true)!;
    let value = hook.value;
    if (!value) {
      const instance =
        currentRenderingInstance as VuactInternalFunctionInstance;
      const startTransition: React.TransitionStartFunction = (callback) => {
        const pending = hook.value[0];
        if (!pending) {
          hook.value = [true, startTransition];
          instance.enqueueForceUpdate();
        }
        startTransitionWithCallback(callback, (error) => {
          if (error !== undefined) {
            callWithErrorHandling(
              () => {
                throw error;
              },
              instance.vInstance,
              ErrorCodes.RENDER_FUNCTION
            );
          } else if (!pending && hook.value[0]) {
            hook.value = notTransitionValue;
            instance.enqueueForceUpdate();
          }
        });
      };

      const notTransitionValue: [boolean, React.TransitionStartFunction] = [
        false,
        startTransition,
      ];
      value = hook.value = notTransitionValue;
    }
    return value;
  };

// TODO 需要在 useLayoutEffect 之前调用
export const useInsertionEffect =
  useLayoutEffect as typeof React.useInsertionEffect;

export function getCacheForType<T>(resourceType: () => T): T {
  // TODO
  return resourceType();
}

export function useCacheRefresh() {
  // TODO
  return () => {};
}

const OPTIMISTIC_PASSTHROW_VALUE: any = [];

function optimisticOnRenderError(this: OptimisticHook) {
  this.nextValue = undefined;
}

function optimisticOnUpdated(this: OptimisticHook) {
  if (this.nextValue) {
    this.value = this.nextValue;
    this.nextValue = undefined;
  }
}

export const useOptimistic: typeof React.useOptimistic = function useOptimistic<
  State,
  Action,
>(passthrough: State, reducer?: (state: State, action: Action) => State): any {
  let hook = nextHook(HookType.Optimistic)!;
  let value: [State, Dispatch<Action>] | undefined;
  if (!hook) {
    const instance = currentRenderingInstance as VuactInternalFunctionInstance;

    value = [passthrough, dispatch];
    hook = {
      type: HookType.Optimistic,
      value: OPTIMISTIC_PASSTHROW_VALUE,
      optimisticActions: [],
      reducer,
      dispatch,
      onRenderError: optimisticOnRenderError,
      onUpdated: optimisticOnUpdated,
    };
    pushHook(hook);

    function dispatch(action: Action) {
      const isTransitionUpdate = addTransitionEndCallback(() => {
        hook.optimisticActions.length = 0;
        instance.enqueueForceUpdate();
      });
      if (!isTransitionUpdate) {
        console.error(
          'An optimistic state update occurred outside a transition or action. To fix, move the update to an action, or wrap with startTransition'
        );
      }
      hook.optimisticActions.push(action);
      instance.enqueueForceUpdate();
      flushJobs();
      if (!isTransitionUpdate) {
        hook.optimisticActions.length = 0;
      }
    }
  } else {
    hook.reducer = reducer;
    if (hook.optimisticActions.length) {
      const optimisticActions = hook.optimisticActions;
      let nextState = passthrough;
      for (let i = 0; i < optimisticActions.length; ++i) {
        const action = optimisticActions[i];
        nextState = hook.reducer
          ? hook.reducer(nextState, action)
          : typeof action === 'function'
            ? action(nextState)
            : action;
      }
      value = hook.nextValue = [nextState, hook.dispatch];
    } else {
      if ((hook.nextValue || hook.value) !== OPTIMISTIC_PASSTHROW_VALUE) {
        hook.nextValue = OPTIMISTIC_PASSTHROW_VALUE;
      }
      value = [passthrough, hook.dispatch];
    }
  }

  return value;
};

export const useActionState: typeof React.useActionState =
  function useActionState<State, Payload>(
    action: (state: Awaited<State>, payload: Payload) => State | Promise<State>,
    initialState?: Awaited<State>,
    permalink?: string
  ): [
    state: Awaited<State>,
    dispatch: (payload?: Payload) => void,
    isPending: boolean,
  ] {
    let hook = nextHook(HookType.ActionState)!;
    if (!hook) {
      const instance =
        currentRenderingInstance as VuactInternalFunctionInstance;

      hook = {
        type: HookType.ActionState,
        value: [initialState!, dispatch, false],
        action,
      };
      pushHook(hook);

      const queue: {
        action: typeof hook.action;
        payload: Payload;
        isInTransition: boolean;
      }[] = [];
      let isDispatching = false;
      let hasTransitionFinishCallback = false;

      function dispatch(payload?: Payload) {
        if (currentRenderingInstance) {
          throw new Error('Cannot update action state while rendering.');
        }
        queue.push({
          action: hook.action,
          payload: payload!,
          isInTransition: _isInTransition,
        });
        if (!isDispatching) {
          isDispatching = true;
          doDispatch();
        }
      }

      const nextDispatch = () => {
        if (queue.length) {
          doDispatch();
        } else {
          isDispatching = false;
        }
      };

      const commit = (fromTransition = false) => {
        let nextState: any;
        if (hook.pendingState) {
          nextState = hook.pendingState[0];
          hook.pendingState = undefined;
        } else {
          nextState = hook.value[0];
        }
        hook.value = [nextState, dispatch, false];
        if (fromTransition) {
          markTransitionUpdate(instance.vInstance);
        }
        instance.enqueueForceUpdate();
      };

      const onTransitionFinish = () => {
        hasTransitionFinishCallback = false;
        commit(true);
      };

      const doDispatch = () => {
        const { action, payload, isInTransition } = queue.shift()!;

        const runAction = () => {
          const currentState = hook.pendingState
            ? hook.pendingState[0]
            : hook.value[0];

          let actionSyncCallSuccess = false;
          const actionResult = callWithAsyncErrorHandling(
            () => {
              const res = action(currentState, payload);
              actionSyncCallSuccess = true;
              return res;
            },
            instance.vInstance,
            ErrorCodes.RENDER_FUNCTION
          );
          if (isThenable(actionResult)) {
            actionResult.then(
              (nextState: any) => {
                hook.pendingState = [nextState];
                if (!isInTransition) {
                  commit();
                }
                nextDispatch();
              },
              (reason: any) => {
                // A rejected action resets the pending state, and cancels all
                // queued actions (React semantics: subsequent dispatches after
                // an action error must not run).
                hook.pendingState = undefined;
                hook.value = [hook.value[0], dispatch, false];
                queue.length = 0;
                instance.enqueueForceUpdate();
              }
            );
            return actionResult as any;
          } else {
            if (actionSyncCallSuccess) {
              if (isInTransition) {
                flushJobs();
              }
              hook.pendingState = [actionResult];
              if (!isInTransition) {
                commit();
              }
            }
            nextDispatch();
          }
        };

        if (isInTransition) {
          const currentValue = hook.value;
          if (!currentValue[2]) {
            markTransitionUpdate(instance.vInstance);
            hook.value = [currentValue[0], dispatch, true];
            instance.enqueueForceUpdate();
          }

          let transitionCallback: (() => void) | undefined;
          if (!hasTransitionFinishCallback) {
            hasTransitionFinishCallback = true;
            transitionCallback = onTransitionFinish;
          }
          startTransitionWithCallback(runAction, transitionCallback);
        } else {
          runAction();
        }
      };
    } else {
      hook.action = action;
    }

    return hook.value;
  };

export const useEffectEvent: typeof React.useEffectEvent =
  function useEffectEvent<T extends Function>(callback: T): T {
    const hook = nextHook(HookType.EffectEvent, true)!;
    if (!hook.value) {
      hook.value = { impl: callback };
    } else {
      hook.value.impl = callback;
    }
    const ref = hook.value;
    return function eventFn(this: unknown) {
      if (currentRenderingInstance) {
        throw new Error(
          "A function wrapped in useEffectEvent can't be called during rendering."
        );
      }
      return ref.impl.apply(undefined, arguments);
    } as any;
  };

export function useMemoCache(size: number): Array<any> {
  const hook = nextHook(HookType.MemoCache, true)!;
  if (!hook.value) {
    const data = new Array(size);
    for (let i = 0; i < size; ++i) {
      data[i] = REACT_MEMO_CACHE_SENTINEL;
    }
    hook.value = data;
  } else {
    const data = hook.value;
    if (data.length !== size) {
      if (__DEV__) {
        console.error(
          'Expected a constant size argument for each invocation of useMemoCache. ' +
            `The previous cache was allocated with size ${data.length} but size ${size} was requested.`
        );
      }
      // Prod-safe resize: grow with sentinel entries or truncate in place
      // instead of leaving out-of-bounds reads that return undefined where a
      // sentinel is expected.
      if (size > data.length) {
        for (let i = data.length; i < size; ++i) {
          data[i] = REACT_MEMO_CACHE_SENTINEL;
        }
      } else {
        data.length = size;
      }
    }
  }
  return hook.value;
}

function depsChanged(
  oldDeps: DependencyList | undefined,
  newDeps: DependencyList | undefined
) {
  if (!oldDeps || !newDeps || oldDeps.length !== newDeps.length) {
    return true;
  }
  for (let i = 0; i < oldDeps.length; ++i) {
    if (!Object.is(oldDeps[i], newDeps[i])) {
      return true;
    }
  }
  return false;
}
