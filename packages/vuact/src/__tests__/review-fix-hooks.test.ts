import { afterEach, describe, expect, it, vi } from 'vitest';
import { h, nextTick, render } from 'vue';
import { useActionState, useMemoCache } from '../hooks';
import { setCurrentRenderingInstance } from '../render-context';
import { lazy } from '../lazy';
import { REACT_MEMO_CACHE_SENTINEL } from '../symbols';
import { resetTransitionsForTests } from '../transition';

function fakeInstance() {
  return {
    hooks: [] as any[],
    currentHookIndex: -1,
    vInstance: {
      appContext: { config: { errorHandler: () => {} } },
    },
    enqueueForceUpdate: vi.fn(),
  } as any;
}

describe('review-fix: useMemoCache prod-safe resize', () => {
  afterEach(() => {
    setCurrentRenderingInstance(undefined);
  });

  it('grows the cache with sentinel entries instead of leaving OOB reads', () => {
    const instance = fakeInstance();
    setCurrentRenderingInstance(instance);

    let cache = useMemoCache(1);
    expect(cache.length).toBe(1);
    expect(cache[0]).toBe(REACT_MEMO_CACHE_SENTINEL);

    // Size grows on a later render: new slots are filled with sentinels.
    instance.currentHookIndex = -1;
    cache = useMemoCache(3);
    expect(cache.length).toBe(3);
    expect(cache[0]).toBe(REACT_MEMO_CACHE_SENTINEL);
    expect(cache[1]).toBe(REACT_MEMO_CACHE_SENTINEL);
    expect(cache[2]).toBe(REACT_MEMO_CACHE_SENTINEL);
  });

  it('truncates in place when the size shrinks', () => {
    const instance = fakeInstance();
    setCurrentRenderingInstance(instance);

    let cache = useMemoCache(4);
    cache[0] = 'kept';
    instance.currentHookIndex = -1;
    cache = useMemoCache(2);
    expect(cache.length).toBe(2);
    expect(cache[0]).toBe('kept');
  });
});

describe('review-fix: useActionState rejection resets pending state', () => {
  const originalReportError = (globalThis as any).reportError;

  afterEach(() => {
    setCurrentRenderingInstance(undefined);
    resetTransitionsForTests();
    (globalThis as any).reportError = originalReportError;
  });

  it('clears pendingState and the pending flag when the action rejects', async () => {
    const instance = fakeInstance();
    setCurrentRenderingInstance(instance);
    (globalThis as any).reportError = () => {};

    const reason = new Error('action rejected');
    const action = vi.fn((_state: string, _payload: string) =>
      Promise.reject(reason)
    );
    const [, dispatch, isPending] = useActionState(action, 'init');

    expect(isPending).toBe(false);
    setCurrentRenderingInstance(undefined);

    dispatch('payload');
    await nextTick();
    await Promise.resolve();

    const hook = instance.hooks[0];
    expect(hook.pendingState).toBeUndefined();
    expect(hook.value[2]).toBe(false);
  });

  it('commits the resolved state for a fulfilled async action', async () => {
    const instance = fakeInstance();
    setCurrentRenderingInstance(instance);

    const action = vi.fn((_state: string, payload: string) =>
      Promise.resolve(`done:${payload}`)
    );
    const [, dispatch] = useActionState(action, 'init');

    setCurrentRenderingInstance(undefined);
    dispatch('one');
    await nextTick();
    await Promise.resolve();

    const hook = instance.hooks[0];
    // commit() moves pendingState into value and clears the pending entry.
    expect(hook.pendingState).toBeUndefined();
    expect(hook.value[0]).toBe('done:one');
    expect(hook.value[2]).toBe(false);
  });
});

describe('review-fix: lazy rejected state machine', () => {
  const originalConsoleError = console.error;
  const originalReportError = (globalThis as any).reportError;

  afterEach(() => {
    setCurrentRenderingInstance(undefined);
    resetTransitionsForTests();
    console.error = originalConsoleError;
    (globalThis as any).reportError = originalReportError;
  });

  function mountLazy(LazyComp: any) {
    const container = document.createElement('div');
    // A rejected/suspending lazy reports through Vue's detached-container
    // error path; swallow that noise so the state-machine call count is what
    // we assert on.
    console.error = () => {};
    (globalThis as any).reportError = () => {};
    try {
      render(h(LazyComp), container);
    } catch {
      // Detached-container Vue error handling may rethrow; ignore here.
    }
    return container;
  }

  it('exposes the lazy component marker and a result slot', () => {
    const LazyComp = lazy(() => Promise.resolve({ default: () => null }));
    expect((LazyComp as any).$$typeof).toBe(Symbol.for('react.lazy'));
    expect(' _result' in LazyComp || '_result' in LazyComp).toBe(true);
  });

  it('does not reload a rejected async loader on a plain re-render', async () => {
    let calls = 0;
    const LazyComp = lazy(() => {
      calls++;
      return Promise.reject(new Error('async loader boom'));
    });

    mountLazy(LazyComp);
    mountLazy(LazyComp);
    // Rejected thenable is cached: the loader runs once, not per render.
    expect(calls).toBe(1);
    await nextTick();
  });

  it('enters the rejected state machine when the loader throws synchronously', () => {
    let calls = 0;
    const LazyComp = lazy(() => {
      calls++;
      throw new Error('sync loader boom');
    });

    mountLazy(LazyComp);
    mountLazy(LazyComp);
    expect(calls).toBe(1);
  });
});
