import { afterEach, describe, expect, it } from 'vitest';
import {
  cache,
  cacheSignal,
  enterCacheBoundary,
  exitCacheBoundary,
  resetCacheForTests,
} from '../cache';

describe('review-fix: cache() / cacheSignal() memoization', () => {
  afterEach(() => {
    resetCacheForTests();
  });

  it('reuses the result for the same arguments and recomputes for new arguments', () => {
    const calls: Array<[number, number]> = [];
    const fn = cache((a: number, b: number) => {
      calls.push([a, b]);
      return a + b;
    });

    expect(fn(1, 2)).toBe(3);
    expect(fn(1, 2)).toBe(3);
    expect(fn(2, 3)).toBe(5);

    expect(calls).toEqual([
      [1, 2],
      [2, 3],
    ]);
  });

  it('reuses the same in-flight thenable for concurrent callers', async () => {
    let resolve!: (value: string) => void;
    const pending = new Promise<string>((r) => {
      resolve = r;
    });
    const fn = cache(() => pending);

    const first = fn();
    const second = fn();
    expect(second).toBe(first);

    resolve('done');
    await expect(first).resolves.toBe('done');
    await expect(second).resolves.toBe('done');

    // Settled value is cached too.
    expect(fn()).toBe('done');
  });

  it('caches a rejected result and does not reload it on repeat calls', () => {
    const reason = new Error('boom');
    let loaderCalls = 0;
    const fn = cache(() => {
      loaderCalls++;
      throw reason;
    });

    expect(() => fn()).toThrow(reason);
    expect(() => fn()).toThrow(reason);
    expect(loaderCalls).toBe(1);
  });

  it('caches a rejected thenable and replays the reason without reloading', async () => {
    const reason = new Error('async boom');
    let loaderCalls = 0;
    const fn = cache(() => {
      loaderCalls++;
      return Promise.reject(reason);
    });

    await expect(fn()).rejects.toBe(reason);
    await expect(fn()).rejects.toBe(reason);
    expect(loaderCalls).toBe(1);
  });

  it('isolates cached values inside a boundary and discards them on exit', () => {
    const fn = cache((n: number) => n * 2);

    enterCacheBoundary();
    expect(fn(3)).toBe(6);
    expect(fn(3)).toBe(6);
    exitCacheBoundary();

    // A fresh global-scope call after exit recomputes (boundary was discarded).
    enterCacheBoundary();
    expect(fn(4)).toBe(8);
    exitCacheBoundary();
  });

  it('cacheSignal returns an AbortSignal that aborts when the boundary exits', () => {
    enterCacheBoundary();
    const signal = cacheSignal();

    expect(signal).toBeInstanceOf(AbortSignal);
    expect(signal.aborted).toBe(false);

    exitCacheBoundary();
    expect(signal.aborted).toBe(true);
  });

  it('resetCacheForTests aborts active signals and clears cached values', () => {
    const fn = cache((n: number) => n);
    expect(fn(7)).toBe(7);

    const signal = cacheSignal();
    expect(signal.aborted).toBe(false);

    resetCacheForTests();
    expect(signal.aborted).toBe(true);
    expect(fn(8)).toBe(8);
  });
});
