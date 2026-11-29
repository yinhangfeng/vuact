import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  cancelEffectCallback,
  flushEffectJobs,
  scheduleEffectCallback,
} from '../scheduler';
import { createRenderContext } from '../render-context';
import {
  addTransitionEndCallback,
  deferInTransition,
  getTransitionRunningCount,
  isInTransition,
  resetTransitionsForTests,
  startTransitionWithCallback,
} from '../transition';

describe('scheduler and transition internals', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('queues effect callbacks until effect jobs are flushed or cancelled', () => {
    vi.useFakeTimers();
    const callback = vi.fn();

    const cancel = scheduleEffectCallback(callback);

    expect(callback).not.toHaveBeenCalled();
    flushEffectJobs();
    expect(callback).toHaveBeenCalledTimes(1);

    const cancelled = vi.fn();
    const cancelCancelled = scheduleEffectCallback(cancelled);
    cancelEffectCallback(cancelCancelled);
    flushEffectJobs();

    expect(cancelled).not.toHaveBeenCalled();
    cancel();
  });

  it('creates isolated render context queues for commit phases', () => {
    const first = createRenderContext() as any;
    const second = createRenderContext() as any;
    const job = () => {};

    first.beforeCommitQueue.push(job);
    first.commitQueue.push(job);
    first.unmountQueue.push(job);

    expect(first.beforeCommitQueue).toEqual([job]);
    expect(first.commitQueue).toEqual([job]);
    expect(first.unmountQueue).toEqual([job]);
    expect(second.beforeCommitQueue).toEqual([]);
    expect(second.commitQueue).toEqual([]);
    expect(second.unmountQueue).toEqual([]);
  });

  it('tracks async transition running count and deferred callbacks', async () => {
    const events: string[] = [];
    let resolveTransition!: () => void;
    const transition = new Promise<void>((resolve) => {
      resolveTransition = resolve;
    });

    startTransitionWithCallback((() => {
      expect(isInTransition()).toBe(true);
      deferInTransition(() => events.push('deferred'));
      expect(addTransitionEndCallback(() => events.push('manual'))).toBe(true);
      return transition;
    }) as any);

    expect(isInTransition()).toBe(false);
    expect(getTransitionRunningCount()).toBe(1);
    expect(events).toEqual([]);

    resolveTransition();
    await transition;
    await Promise.resolve();

    expect(getTransitionRunningCount()).toBe(0);
    expect(events).toEqual(['deferred', 'manual']);
    expect(addTransitionEndCallback(() => events.push('late'))).toBe(false);
  });

  it('reports transition errors through the current global handler', () => {
    const reportError = vi.fn();
    vi.stubGlobal('reportError', reportError);

    startTransitionWithCallback(() => {
      throw new Error('transition failed');
    });

    expect(reportError).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'transition failed' })
    );
  });

  it('reports rejected async transition errors through the current global handler', async () => {
    const reportError = vi.fn();
    vi.stubGlobal('reportError', reportError);

    startTransitionWithCallback((async () => {
      throw new Error('async transition failed');
    }) as any);
    await Promise.resolve();
    await Promise.resolve();

    expect(reportError).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'async transition failed' })
    );
  });

  it('resets unfinished transition state between compatibility tests', () => {
    const events: string[] = [];

    startTransitionWithCallback((() => new Promise(() => {})) as any);
    addTransitionEndCallback(() => events.push('stale'));
    resetTransitionsForTests();

    expect(isInTransition()).toBe(false);
    expect(getTransitionRunningCount()).toBe(0);
    expect(events).toEqual([]);
  });
});
