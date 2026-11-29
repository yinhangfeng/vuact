import { afterEach, describe, expect, it, vi } from 'vitest';
import Scheduler from './scheduler-mock';
import {
  act,
  assertLog,
  waitFor,
  waitForPaint,
  waitForThrow,
} from './react-19-test-utils';
import { nextTick, scheduleEffectCallback } from 'vuact';

describe('React 19 test utilities', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('assertLog consumes and compares scheduler output', () => {
    Scheduler.log('A');

    assertLog(['A']);

    expect(() => assertLog(['A'])).toThrow();
  });

  it('waitFor collects microtask output before comparing', async () => {
    queueMicrotask(() => Scheduler.log('async'));

    await waitFor(['async']);
  });

  it('waitFor resolves a matching prefix without consuming later work', async () => {
    queueMicrotask(() => {
      Scheduler.log('first');
      queueMicrotask(() => Scheduler.log('later'));
    });

    await waitFor(['first']);
    await Promise.resolve();

    assertLog(['later']);
  });

  it('waitForPaint stops before flushing deferred effects', async () => {
    Scheduler.log('render');
    const deferred = vi.fn(() => Scheduler.log('deferred'));
    const flushUntilNextPaint = vi
      .spyOn(Scheduler, 'unstable_flushUntilNextPaint')
      .mockImplementation(() => {});

    await waitForPaint(['render']);

    expect(flushUntilNextPaint).not.toHaveBeenCalled();
    expect(deferred).not.toHaveBeenCalled();
  });

  it('act does not flush deferred effects while an async callback is pending', async () => {
    let release!: () => void;
    const pending = new Promise<void>((resolve) => {
      release = resolve;
    });

    const actResult = act(async () => {
      scheduleEffectCallback(() => Scheduler.log('deferred'));
      await pending;
    });

    await nextTick();
    expect(Scheduler.unstable_clearYields()).toEqual([]);
    release();
    await actResult;

    assertLog(['deferred']);
  });

  it('act flushes effects scheduled after an async callback resumes', async () => {
    await act(async () => {
      await Promise.resolve();
      scheduleEffectCallback(() => Scheduler.log('deferred'));
    });

    assertLog(['deferred']);
  });

  it('act preserves synchronous flushing before returning', () => {
    act(() => {
      scheduleEffectCallback(() => Scheduler.log('sync deferred'));
    });

    assertLog(['sync deferred']);
  });

  it('waitForThrow fails when no matching error is observed', async () => {
    let error: unknown;
    try {
      await waitForThrow('expected failure');
    } catch (caught) {
      error = caught;
    }

    expect(error).toBeInstanceOf(Error);
    expect((error as Error).message).toContain('expected failure');
  });

  it('waitForThrow observes errors reported during queued rendering', async () => {
    queueMicrotask(() => console.error(new Error('render failed')));

    await waitForThrow('render failed');
  });
});
