import version from 'vuact-shared/src/ReactVersion';
import { Children } from './children';
import { createMutableSource } from './mutable-source';
import { createRef } from './create-ref';
import { Component, PureComponent } from './component';
import { createContext, createServerContext } from './context';
import { forwardRef } from './forward-ref';
import { lazy } from './lazy';
import { memo } from './memo';
import {
  useCallback,
  useContext,
  use,
  useEffect,
  useEffectEvent,
  useImperativeHandle,
  useDebugValue,
  useInsertionEffect,
  useLayoutEffect,
  useMemo,
  useMutableSource,
  useSyncExternalStore,
  useReducer,
  useRef,
  useState,
  useTransition,
  useDeferredValue,
  useId,
  getCacheForType,
  useCacheRefresh,
  useOptimistic,
  useActionState,
} from './hooks';
import { Fragment } from './fragment';
import { StrictMode } from './strict-mode';
import { Profiler } from './profiler';
import { Suspense, SuspenseList } from './suspense';
import {
  createElement,
  cloneElement,
  isValidElement,
  createFactory,
} from './element';
import { addTransitionType, startTransition } from './transition';
import { act } from './act';
import { ReactSharedInternals } from './shared-internals';
import { captureOwnerStack } from './capture-owner-stack';
import { cache, cacheSignal } from './cache';
import * as ReactCompilerRuntime from './compiler-runtime';
import {
  REACT_ACTIVITY_TYPE,
  REACT_LEGACY_HIDDEN_TYPE,
  REACT_OPTIMISTIC_KEY,
  REACT_SCOPE_TYPE,
  REACT_SUSPENSE_LIST_TYPE,
  REACT_TRACING_MARKER_TYPE,
  REACT_VIEW_TRANSITION_TYPE,
} from 'vuact-shared/src/ReactSymbols';

const vuactVersion =
  typeof __PACKAGE_VERSION__ !== 'undefined' ? __PACKAGE_VERSION__ : '0.0.0';

/**
 * React 19 的 `startGestureTransition` 在 vuact 中尚未实现，这里仅作为
 * React API 表面兼容的占位导出（placeholder）。
 *
 * 注意：它不是“空操作”，调用时总会抛出错误；调用方不应依赖它执行任何
 * 手势转场逻辑。待 enableGestureTransition 能力落地后再替换为真实实现。
 */
function unstable_startGestureTransition(): never {
  // 保持与既有公共 API 测试一致的错误文案，同时在上方 JSDoc 说明占位语义。
  throw new Error(
    'startGestureTransition should not be exported when the enableGestureTransition flag is off.'
  );
}

export {
  Children,
  createMutableSource,
  createRef,
  Component,
  PureComponent,
  createContext,
  createServerContext,
  forwardRef,
  lazy,
  memo,
  useCallback,
  useContext,
  use,
  useEffect,
  useEffectEvent,
  useImperativeHandle,
  useDebugValue,
  useInsertionEffect,
  useLayoutEffect,
  useMemo,
  useMutableSource,
  useSyncExternalStore,
  useReducer,
  useRef,
  useState,
  getCacheForType as unstable_getCacheForType,
  useCacheRefresh as unstable_useCacheRefresh,
  Fragment,
  Profiler,
  StrictMode,
  // unstable_DebugTracingMode,
  Suspense,
  createElement,
  cloneElement,
  isValidElement,
  version,
  vuactVersion,
  ReactSharedInternals as __SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED,
  ReactSharedInternals as __CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,
  ReactCompilerRuntime as __COMPILER_RUNTIME,
  // Deprecated behind disableCreateFactory
  createFactory,
  // Concurrent Mode
  useTransition,
  startTransition,
  useDeferredValue,
  useOptimistic,
  useActionState,
  SuspenseList,
  REACT_SUSPENSE_LIST_TYPE as unstable_SuspenseList,
  REACT_LEGACY_HIDDEN_TYPE as unstable_LegacyHidden,
  REACT_ACTIVITY_TYPE as Activity,
  // unstable_Offscreen,
  // unstable_getCacheSignal,
  // unstable_getCacheForType,
  // unstable_useCacheRefresh,
  // unstable_Cache,
  // // enableScopeAPI
  REACT_SCOPE_TYPE as unstable_Scope,
  // enableTransitionTracing
  REACT_TRACING_MARKER_TYPE as unstable_TracingMarker,
  // enableViewTransition
  REACT_VIEW_TRANSITION_TYPE as ViewTransition,
  // enableGestureTransition
  unstable_startGestureTransition,
  // enableOptimisticKey
  REACT_OPTIMISTIC_KEY as optimisticKey,
  useId,
  act,
  act as unstable_act,
  captureOwnerStack,
  cache,
  cacheSignal,
  addTransitionType,
};
