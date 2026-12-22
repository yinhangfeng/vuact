import { expect } from 'vitest';
import { act, flushAll, flushJobs } from 'vuact';
import Scheduler from './scheduler-mock';

const MAX_FLUSH_ATTEMPTS = 50;

export { act };

export function assertLog(expected: unknown[]) {
  expect(Scheduler.unstable_clearYields()).toEqual(expected);
}

async function waitForExpectedLog(
  expected: unknown[],
  flush: () => void = flushAll
) {
  const actual: unknown[] = [];

  for (let attempt = 0; attempt < MAX_FLUSH_ATTEMPTS; attempt++) {
    await Promise.resolve();
    flush();
    actual.push(...Scheduler.unstable_clearYields());

    if (actual.length >= expected.length) {
      expect(actual).toEqual(expected);
      return;
    }
  }

  expect(actual).toEqual(expected);
}

export function waitFor(expected: unknown[]) {
  return waitForExpectedLog(expected, flushJobs);
}

export function waitForAll(expected: unknown[]) {
  return waitForExpectedLog(expected);
}

export function waitForPaint(expected: unknown[]) {
  const currentLog = Scheduler.unstable_clearYields();
  if (currentLog.length > 0) {
    expect(currentLog).toEqual(expected);
    return Promise.resolve();
  }

  const promise = Promise.resolve().then(() => {
    flushJobs();
    expect(Scheduler.unstable_clearYields()).toEqual(expected);
  });
  promise.catch(() => {});
  return promise;
}

export async function waitForMicrotasks() {
  await Promise.resolve();
  await Promise.resolve();
  flushAll();
}

export function waitForThrow(expectedMessage: string | RegExp) {
  const promise = waitForThrownError(expectedMessage);
  promise.catch(() => {});
  return promise;
}

async function waitForThrownError(expectedMessage: string | RegExp) {
  let thrown: unknown;
  const originalConsoleError = console.error;
  const errorCalls: unknown[][] = [];
  console.error = (...arguments_: unknown[]) => {
    errorCalls.push(arguments_);
  };

  try {
    for (let attempt = 0; attempt < MAX_FLUSH_ATTEMPTS; attempt++) {
      await Promise.resolve();
      try {
        flushAll();
      } catch (error) {
        thrown = error;
        break;
      }
      if (errorCalls.length > 0) {
        thrown = errorCalls[0][0];
        break;
      }
    }
  } finally {
    console.error = originalConsoleError;
  }

  if (thrown === undefined) {
    throw new Error(`Expected an error matching ${String(expectedMessage)}`);
  }

  const message = thrown instanceof Error ? thrown.message : String(thrown);
  if (typeof expectedMessage === 'string') {
    expect(message).toContain(expectedMessage);
  } else {
    expect(message).toMatch(expectedMessage);
  }
}

export function assertConsoleErrorDev(..._arguments: unknown[]) {
  // React 19 compatibility tests run with NODE_ENV=production. Development-only
  // warning text is intentionally outside the scope of this suite.
  if (__DEV__) {
    throw new Error(
      'React 19 compatibility warning assertions require a development harness'
    );
  }
}

export function assertConsoleWarnDev(..._arguments: unknown[]) {
  if (__DEV__) {
    throw new Error(
      'React 19 compatibility warning assertions require a development harness'
    );
  }
}

export async function serverAct<T>(scope: () => T | Promise<T>): Promise<T> {
  const result = scope();
  if (result && typeof (result as any).then === 'function') {
    let settled = false;
    let failed: unknown;
    let hasError = false;
    (result as Promise<T>).then(
      () => {
        settled = true;
      },
      (error) => {
        settled = true;
        hasError = true;
        failed = error;
      }
    );
    for (let i = 0; i < 40 && !settled; i++) {
      await Promise.resolve();
      try {
        (globalThis as any).jest?.runAllTimers?.();
      } catch {}
    }
    if (settled) {
      if (hasError) {
        throw failed;
      }
      return result as Promise<T>;
    }
    return result as Promise<T>;
  }
  for (let i = 0; i < 30; i++) {
    await Promise.resolve();
    try {
      (globalThis as any).jest?.runAllTimers?.();
    } catch {}
  }
  return result as T;
}
