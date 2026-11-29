import type { BenchResult } from './runner';

declare global {
  interface Window {
    __VUACT_BENCH_RESULT__?: BenchResult;
    __VUACT_BENCH_MARKS__?: Record<string, unknown>;
  }
}

export function publishBenchResult(result: BenchResult) {
  window.__VUACT_BENCH_RESULT__ = result;

  if (result.status === 'failed') {
    console.error('[vuact-bench] benchmark failed', result);
    return;
  }

  console.table(
    result.operations.map((operation) => ({
      operation: operation.name,
      status: operation.status,
      median: operation.duration.median.toFixed(2),
      mean: operation.duration.mean.toFixed(2),
      p95: operation.duration.p95.toFixed(2),
      samples: operation.duration.samples.length,
    }))
  );
}

export function createFailedBenchResult(input: {
  framework: string;
  runtime: string;
  message: string;
  stack?: string;
}): BenchResult {
  return {
    status: 'failed',
    framework: input.framework,
    runtime: input.runtime,
    mode: 'auto',
    startedAt: new Date().toISOString(),
    completedAt: new Date().toISOString(),
    config: {
      operations: [],
      iterations: 0,
      warmup: 0,
      trace: false,
      profile: false,
    },
    environment: getPageEnvironment(),
    operations: [],
    marks: {},
    errors: [
      {
        message: input.message,
        stack: input.stack,
      },
    ],
  };
}

export function getPageEnvironment() {
  return {
    userAgent: navigator.userAgent,
    url: location.href,
  };
}
