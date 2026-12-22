import type React from 'react';
import type { ComponentInternalInstance } from 'vue';
import { isThenable } from './thenable';
import { reportGlobalError } from './utils/utils';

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

export function startTransitionWithCallback(
  scope: React.TransitionFunction,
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
    if (activeTransitionTypes) {
      lastTransitionTypes = Array.from(activeTransitionTypes);
    }
    activeTransitionTypes = previousTransitionTypes;
    _isInTransition = false;
    if (isThenable(scopeResult)) {
      scopeResult.then(_onTransitionFinish, _onTransitionError);
    } else {
      _onTransitionFinish();
    }
  } catch (err: any) {
    activeTransitionTypes = previousTransitionTypes;
    _isInTransition = false;
    _onTransitionError(err);
  }
}

export function startTransition(scope: React.TransitionFunction) {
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
  queueMicrotask(() => {
    queueMicrotask(() => {
      const count = viewTransitionUpdateCounts.get(instance) ?? 0;
      if (count <= 1) {
        viewTransitionUpdateCounts.delete(instance);
      } else {
        viewTransitionUpdateCounts.set(instance, count - 1);
      }
    });
  });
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
  // Two microtasks ensure cleanup runs after Vue's queued flush (which is
  // itself a microtask), even when markTransitionUpdate runs before enqueue.
  queueMicrotask(() => {
    queueMicrotask(() => {
      const count = transitionUpdateCounts.get(instance) ?? 0;
      if (count <= 1) {
        transitionUpdateCounts.delete(instance);
      } else {
        transitionUpdateCounts.set(instance, count - 1);
      }
    });
  });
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
