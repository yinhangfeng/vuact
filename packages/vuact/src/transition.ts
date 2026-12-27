import type React from 'react';
import type { ComponentInternalInstance } from 'vue';
import { isThenable } from './thenable';
import { reportGlobalError } from './utils/utils';

/**
 * App-level limitation: transition state is module-global (one in-flight
 * transition tree per JS context). It is isolated between tests via
 * `resetTransitionsForTests()`. Concurrent SSR render passes must not interleave
 * transitions; each render pass should finish its transition work before the
 * next pass starts.
 */
export let _isInTransition = false;
let runningCount = 0;
let activeTransitionTypes: Set<string> | null = null;
let lastTransitionTypes: string[] | null = null;
let transitionCallbacks: (() => void)[] = [];

function onTransitionFinish() {
  --runningCount;
  if (runningCount === 0) {
    const callbacks = transitionCallbacks;
    transitionCallbacks = [];
    for (const callback of callbacks) {
      callback();
    }
  }
}

function onTransitionError(error?: any) {
  onTransitionFinish();
}

/**
 * `startTransition` 接受的 scope。
 *
 * `@types/react` 18 的 `TransitionFunction` 是 `() => VoidOrUndefinedOnly`，不收
 * 返回 Promise 的回调；但 vuact 的 transition 运行时本来就等 thenable settle
 * （见下面的 `isThenable(scopeResult)` 分支，`addTransitionType` 在 continuation
 * 里加的类型也不会丢），React 19 的类型也把 async scope 放开了。这里在 React 的
 * 签名上并一条 async 形式，让「装 18 的类型」和「装 19 的类型」都能写
 * `startTransition(async () => …)`。
 */
export type TransitionScope = React.TransitionFunction | (() => Promise<void>);

export function startTransitionWithCallback(
  scope: TransitionScope,
  callback?: (error?: any) => void
) {
  const previousTransitionTypes = activeTransitionTypes;
  activeTransitionTypes = new Set();
  _isInTransition = true;
  ++runningCount;

  let _onTransitionFinish = onTransitionFinish;
  let _onTransitionError = (error: any) => {
    onTransitionError(error);
    reportGlobalError(error);
  };
  if (callback) {
    _onTransitionFinish = () => {
      transitionCallbacks.push(callback);
      onTransitionFinish();
    };
    _onTransitionError = (error: any) => {
      transitionCallbacks.push(() => {
        callback(error);
      });
      onTransitionError(error);
    };
  }

  try {
    const scopeResult = scope();
    if (isThenable(scopeResult)) {
      // Keep the active transition types alive until the async scope settles
      // so types added in a continuation are not lost. `_isInTransition`
      // still flips back to false synchronously, matching the sync path.
      scopeResult.then(
        () => {
          if (activeTransitionTypes) {
            lastTransitionTypes = Array.from(activeTransitionTypes);
          }
          activeTransitionTypes = previousTransitionTypes;
          _onTransitionFinish();
        },
        (error: any) => {
          activeTransitionTypes = previousTransitionTypes;
          _onTransitionError(error);
        }
      );
      _isInTransition = false;
    } else {
      if (activeTransitionTypes) {
        lastTransitionTypes = Array.from(activeTransitionTypes);
      }
      activeTransitionTypes = previousTransitionTypes;
      _isInTransition = false;
      _onTransitionFinish();
    }
  } catch (err: any) {
    activeTransitionTypes = previousTransitionTypes;
    _isInTransition = false;
    _onTransitionError(err);
  }
}

export function startTransition(scope: TransitionScope) {
  startTransitionWithCallback(scope);
}

export function addTransitionType(type: string): void {
  if (activeTransitionTypes) {
    activeTransitionTypes.add(type);
    return;
  }
  if (__DEV__) {
    console.error(
      'addTransitionType can only be called inside a `startTransition()` ' +
        'callback. It must be associated with a specific Transition.'
    );
  }
  startTransition(() => {
    addTransitionType(type);
  });
}

export function isInTransition() {
  return _isInTransition;
}

export function getActiveTransitionTypes(): string[] | null {
  if (activeTransitionTypes) {
    return Array.from(activeTransitionTypes);
  }
  return lastTransitionTypes;
}

export function getTransitionRunningCount() {
  return runningCount;
}

export function resetTransitionsForTests() {
  _isInTransition = false;
  runningCount = 0;
  activeTransitionTypes = null;
  lastTransitionTypes = null;
  transitionCallbacks = [];
  transitionUpdateCounts.clear();
  viewTransitionUpdateCounts.clear();
  transitionUpdateVersion = 0;
  pendingTransitionSuspenseThenables.clear();
  transitionSuspenseSettledCallbacks.length = 0;
}

export function addTransitionEndCallback(callback: () => void) {
  if (runningCount > 0) {
    transitionCallbacks.push(callback);
    return true;
  }
  return false;
}

/**
 * 如果在 transition 中，则等待 transition 结束后执行，否则立即执行
 */
export function deferInTransition(func: () => void) {
  if (_isInTransition) {
    addTransitionEndCallback(func);
  } else {
    func();
  }
}

const transitionUpdateCounts = new Map<object, number>();
let transitionUpdateVersion = 0;

/**
 * Marks a Vue component instance whose upcoming update originates from a
 * Transition. Suspense uses this to retain already-committed content instead
 * of switching to the fallback while the transition is suspended.
 */
const viewTransitionUpdateCounts = new Map<object, number>();

/**
 * Marks instances whose pending Vue flush came from a Transition for
 * ViewTransition lifecycle eligibility. Kept separate from
 * transitionUpdateCounts, which also controls Suspense retention semantics.
 */
function schedulePostFlushCleanup(
  counts: Map<object, number>,
  instance: ComponentInternalInstance
) {
  // Two microtasks: the first lets Vue's queued flush run, the second keeps
  // the mark visible through post-render commit hooks (onMounted/onUpdated).
  // queuePostFlushCb fires too early relative to React act/commit timing.
  queueMicrotask(() => {
    queueMicrotask(() => {
      const count = counts.get(instance) ?? 0;
      if (count <= 1) {
        counts.delete(instance);
      } else {
        counts.set(instance, count - 1);
      }
    });
  });
}

export function markViewTransitionUpdate(
  instance: ComponentInternalInstance | null | undefined
) {
  if (!instance) {
    return;
  }
  viewTransitionUpdateCounts.set(
    instance,
    (viewTransitionUpdateCounts.get(instance) ?? 0) + 1
  );
  schedulePostFlushCleanup(viewTransitionUpdateCounts, instance);
}

export function isViewTransitionUpdateInstance(instance: any): boolean {
  return !!instance && viewTransitionUpdateCounts.has(instance);
}

export function markTransitionUpdate(
  instance: ComponentInternalInstance | null | undefined
) {
  if (!instance) {
    return;
  }
  transitionUpdateVersion++;
  transitionUpdateCounts.set(
    instance,
    (transitionUpdateCounts.get(instance) ?? 0) + 1
  );
  markViewTransitionUpdate(instance);
  schedulePostFlushCleanup(transitionUpdateCounts, instance);
}

export function getTransitionUpdateVersion() {
  return transitionUpdateVersion;
}

export function isTransitionUpdateInstance(instance: any): boolean {
  return !!instance && transitionUpdateCounts.has(instance);
}

export function isInTransitionUpdateTree(
  instance: any,
  boundary: any
): boolean {
  // The transition state update may live on a component above the Suspense
  // boundary (for example App owns the state while rendering <Suspense>).
  // Check the full ancestor chain rather than stopping at the boundary.
  void boundary;
  for (let current = instance; current; current = current.parent) {
    if (transitionUpdateCounts.has(current)) {
      return true;
    }
  }
  return false;
}

const pendingTransitionSuspenseThenables = new Set<object>();
const transitionSuspenseSettledCallbacks: (() => void)[] = [];

export function markTransitionSuspensePending(thenable: any) {
  if (thenable && typeof thenable === 'object') {
    pendingTransitionSuspenseThenables.add(thenable);
  }
}

export function markTransitionSuspenseResolved(thenable: any) {
  if (
    !thenable ||
    !pendingTransitionSuspenseThenables.delete(thenable) ||
    pendingTransitionSuspenseThenables.size !== 0
  ) {
    return;
  }
  const callbacks = transitionSuspenseSettledCallbacks.splice(0);
  for (const callback of callbacks) {
    callback();
  }
}

/**
 * Runs immediately when no Transition Suspense thenable is pending, otherwise
 * waits until all currently pending Transition Suspense thenables settle.
 */
export function hasPendingTransitionSuspense() {
  return pendingTransitionSuspenseThenables.size > 0;
}

export function whenTransitionSuspenseSettled(callback: () => void) {
  if (pendingTransitionSuspenseThenables.size === 0) {
    callback();
  } else {
    transitionSuspenseSettledCallbacks.push(callback);
  }
}
