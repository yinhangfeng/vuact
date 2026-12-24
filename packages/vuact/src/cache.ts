import type React from 'react';
import { isThenable, type Thenable } from './thenable';

/**
 * React 19 `cache()` memoization boundary.
 *
 * Scope semantics (Vuact adaptation):
 * - React scopes cached values to a cache boundary (root / server request).
 *   Vuact does not have an explicit cache boundary context yet, so the
 *   current boundary defaults to the module/request scope.
 * - `enterCacheBoundary()` / `exitCacheBoundary()` push/pop an isolated
 *   boundary so a render pass or SSR request cannot leak cached values into
 *   another concurrent render pass.
 * - Within a boundary, the same arguments reuse the same result; an in-flight
 *   (pending) thenable is reused too, so concurrent callers share one promise.
 * - Rejected results are cached as well. A retry only happens when the
 *   boundary is re-entered (e.g. fresh mount / next request), mirroring React
 *   remount semantics.
 *
 * Known limitation: there is no cache invalidation yet, so values live for
 * the lifetime of the boundary (module scope until `resetCacheForTests()`).
 */

interface CacheEntry {
  args: any[];
  settled: boolean;
  value?: any;
  reason?: any;
  thenable?: Thenable<any>;
}

type CacheBoundary = Map<Function, CacheEntry[]>;

const globalBoundary: CacheBoundary = new Map();
const boundaryStack: CacheBoundary[] = [];
const boundaryControllers = new Map<CacheBoundary, AbortController>();

function currentBoundary(): CacheBoundary {
  return boundaryStack.length
    ? boundaryStack[boundaryStack.length - 1]
    : globalBoundary;
}

function argsMatch(a: any[], b: any[]): boolean {
  if (a.length !== b.length) {
    return false;
  }
  for (let i = 0; i < a.length; i++) {
    if (!Object.is(a[i], b[i])) {
      return false;
    }
  }
  return true;
}

function getOrCreateEntry(
  boundary: CacheBoundary,
  fn: Function,
  args: any[]
): { entries: CacheEntry[]; entry: CacheEntry | undefined } {
  let entries = boundary.get(fn);
  if (!entries) {
    entries = [];
    boundary.set(fn, entries);
  }
  for (const entry of entries) {
    if (argsMatch(entry.args, args)) {
      return { entries, entry };
    }
  }
  return { entries, entry: undefined };
}

function trackThenable(
  entry: CacheEntry,
  entries: CacheEntry[],
  thenable: Thenable<any>
): Thenable<any> {
  entry.thenable = thenable;
  thenable.then(
    (value) => {
      entry.settled = true;
      entry.value = value;
    },
    (reason) => {
      entry.settled = true;
      entry.reason = reason;
    }
  );
  entries.push(entry);
  return thenable;
}

export const cache: typeof React.cache = function cache(fn: Function) {
  const cached = function (...args: any[]): any {
    const boundary = currentBoundary();
    const { entries, entry } = getOrCreateEntry(boundary, fn, args);
    if (entry) {
      if (entry.settled) {
        if (entry.reason !== undefined) {
          // Replay the rejected thenable for async callers; rethrow the
          // synchronous reason for non-thenable failures.
          if (entry.thenable) {
            return entry.thenable;
          }
          throw entry.reason;
        }
        return entry.value;
      }
      // Reuse the same in-flight thenable so concurrent callers share one
      // pending promise.
      return entry.thenable;
    }

    const fresh: CacheEntry = { args, settled: false };
    let result: any;
    try {
      result = fn.apply(null, args);
    } catch (reason) {
      fresh.settled = true;
      fresh.reason = reason;
      entries.push(fresh);
      throw reason;
    }

    if (isThenable(result)) {
      return trackThenable(fresh, entries, result);
    }
    fresh.settled = true;
    fresh.value = result;
    entries.push(fresh);
    return result;
  };
  return cached as any;
};

/**
 * Push a fresh isolated cache boundary. Everything cached until
 * `exitCacheBoundary()` is scoped to this boundary and is discarded on exit.
 */
export function enterCacheBoundary(): void {
  boundaryStack.push(new Map());
}

/**
 * Pop the current boundary, aborting any `cacheSignal()` controllers bound to
 * it. The global module scope is unaffected.
 */
export function exitCacheBoundary(): void {
  const boundary = boundaryStack.pop();
  if (!boundary) {
    return;
  }
  const controller = boundaryControllers.get(boundary);
  if (controller) {
    controller.abort();
    boundaryControllers.delete(boundary);
  }
}

/**
 * Clear every cached value and abort every boundary signal. Intended for
 * test isolation and SSR teardown; not part of the public React API.
 */
export function resetCacheForTests(): void {
  globalBoundary.clear();
  boundaryStack.length = 0;
  for (const controller of boundaryControllers.values()) {
    controller.abort();
  }
  boundaryControllers.clear();
}

/**
 * React 19 `cacheSignal()` returns an AbortSignal that aborts when any cached
 * value in the current boundary is invalidated. Vuact has no cache
 * invalidation yet, so the signal only aborts when the boundary exits or
 * `resetCacheForTests()` runs; it stays alive for the whole active boundary.
 */
export const cacheSignal = function cacheSignal(): AbortSignal {
  const boundary = currentBoundary();
  let controller = boundaryControllers.get(boundary);
  if (!controller) {
    controller = new AbortController();
    boundaryControllers.set(boundary, controller);
  }
  return controller.signal;
};
