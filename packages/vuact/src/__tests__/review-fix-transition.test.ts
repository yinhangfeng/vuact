import { afterEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import {
  addTransitionEndCallback,
  addTransitionType,
  getActiveTransitionTypes,
  getTransitionRunningCount,
  hasPendingTransitionSuspense,
  isInTransition,
  isTransitionUpdateInstance,
  isViewTransitionUpdateInstance,
  markTransitionUpdate,
  resetTransitionsForTests,
  startTransition,
  startTransitionWithCallback,
  whenTransitionSuspenseSettled,
} from '../transition';

describe('review-fix: transition lifecycle and marker cleanup', () => {
  afterEach(() => {
    resetTransitionsForTests();
    vi.useRealTimers();
  });

  it('tracks the sync transition running count and in-transition flag', () => {
    let inside = false;
    startTransition(() => {
      inside = isInTransition();
    });

    expect(inside).toBe(true);
    expect(isInTransition()).toBe(false);
    expect(getTransitionRunningCount()).toBe(0);
  });

  it('accepts an async scope and counts it until the scope settles', async () => {
    // 这条同时是类型守卫：`@types/react` 18 的 TransitionFunction 不收返回
    // Promise 的回调，`TransitionScope` 允许 async 形式后，两个 @types/react
    // 大版本下这行都要能编译（`tsc -b` 会带测试文件）。
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });

    startTransition(async () => {
      addTransitionType('async-scope');
      await gate;
    });

    // 同步部分结束后 `isInTransition()` 就翻回 false（和 sync 路径一致），
    // 但 running count 在 scope settle 前一直挂着。
    expect(isInTransition()).toBe(false);
    expect(getTransitionRunningCount()).toBe(1);

    release();
    await gate;
    await Promise.resolve();

    expect(getTransitionRunningCount()).toBe(0);
    expect(getActiveTransitionTypes()).toEqual(['async-scope']);
  });

  it('records transition types added inside the transition', () => {
    startTransition(() => {
      addTransitionType('enter');
      addTransitionType('share');
      expect(getActiveTransitionTypes()).toEqual(['enter', 'share']);
    });

    // After the transition finishes the last types are retained for readers.
    expect(getActiveTransitionTypes()).toEqual(['enter', 'share']);
    expect(getTransitionRunningCount()).toBe(0);
  });

  it('keeps types added in an async continuation after the scope settles', async () => {
    let resolve!: (value: string) => void;
    const deferred = new Promise<string>((r) => {
      resolve = r;
    });
    startTransitionWithCallback((() => deferred) as any);

    expect(getTransitionRunningCount()).toBe(1);
    addTransitionType('async-type');

    resolve('ok');
    await deferred;
    await Promise.resolve();

    expect(getTransitionRunningCount()).toBe(0);
    expect(getActiveTransitionTypes()).toEqual(['async-type']);
  });

  it('clears update markers after the post-commit flush', async () => {
    const instance = {} as any;
    markTransitionUpdate(instance);

    expect(isTransitionUpdateInstance(instance)).toBe(true);
    expect(isViewTransitionUpdateInstance(instance)).toBe(true);

    await nextTick();
    await nextTick();

    expect(isTransitionUpdateInstance(instance)).toBe(false);
    expect(isViewTransitionUpdateInstance(instance)).toBe(false);
  });

  it('runs settled callbacks immediately when no suspense thenable is pending', () => {
    const events: string[] = [];
    expect(hasPendingTransitionSuspense()).toBe(false);
    whenTransitionSuspenseSettled(() => events.push('settled'));
    expect(events).toEqual(['settled']);
  });

  it('defers end callbacks until the transition finishes', () => {
    const events: string[] = [];
    startTransition(() => {
      addTransitionEndCallback(() => events.push('end'));
    });
    expect(events).toEqual(['end']);
  });

  it('resetTransitionsForTests clears all transition state', () => {
    startTransition(() => {
      addTransitionType('x');
    });
    resetTransitionsForTests();

    expect(isInTransition()).toBe(false);
    expect(getTransitionRunningCount()).toBe(0);
    expect(getActiveTransitionTypes()).toBeNull();
    expect(hasPendingTransitionSuspense()).toBe(false);
  });
});
