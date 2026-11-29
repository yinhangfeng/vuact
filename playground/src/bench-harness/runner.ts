import {
  aggregateDurations,
  captureHeap,
  diffHeap,
  toOperationError,
  type DurationStats,
  type HeapDelta,
  type OperationError,
} from './metrics';
import {
  DEFAULT_OPERATIONS,
  operations,
  parseOperations,
  type OperationName,
} from './operations';
import { getPageEnvironment } from './reporter';

export interface BenchConfig {
  operations: OperationName[];
  iterations: number;
  warmup: number;
  trace: boolean;
  profile: boolean;
}

export interface BenchProfileEvent {
  phase: 'start' | 'end';
  operation: OperationName;
  iteration: number;
}

export interface BenchOperationResult {
  name: OperationName;
  status: 'passed' | 'failed';
  duration: DurationStats;
  checks: Array<{
    ok: boolean;
    details: Record<string, unknown>;
  }>;
  heap: HeapDelta[];
  errors: OperationError[];
}

export interface BenchResult {
  status: 'passed' | 'failed';
  framework: string;
  runtime: string;
  mode: 'manual' | 'auto';
  startedAt: string;
  completedAt: string;
  config: BenchConfig;
  environment: ReturnType<typeof getPageEnvironment>;
  operations: BenchOperationResult[];
  marks: Record<string, unknown>;
  errors: OperationError[];
}

declare global {
  interface Window {
    __VUACT_BENCH_PROFILE_EVENT__?: (
      event: BenchProfileEvent
    ) => void | Promise<void>;
  }
}

export function parseBenchConfig(searchParams: URLSearchParams): BenchConfig {
  return {
    operations: parseOperations(searchParams.get('ops')),
    iterations: parsePositiveInteger(searchParams.get('iterations'), 20),
    warmup: parseNonNegativeInteger(searchParams.get('warmup'), 0),
    trace: searchParams.get('trace') === 'true',
    profile: searchParams.get('profile') === 'true',
  };
}

export async function runBenchmark(input: {
  framework: string;
  runtime: string;
  config: BenchConfig;
}): Promise<BenchResult> {
  const startedAt = new Date().toISOString();
  const operationResults: BenchOperationResult[] = [];
  const errors: OperationError[] = [];

  await waitForElement('#run');

  for (const operationName of input.config.operations) {
    const operation = operations[operationName];

    if (!operation) {
      operationResults.push(createFailedOperation(operationName, []));
      continue;
    }

    const result = await runOperation(operationName, input.config);
    operationResults.push(result);
  }

  const result: BenchResult = {
    status: operationResults.every((operation) => operation.status === 'passed')
      ? 'passed'
      : 'failed',
    framework: input.framework,
    runtime: input.runtime,
    mode: 'auto',
    startedAt,
    completedAt: new Date().toISOString(),
    config: input.config,
    environment: getPageEnvironment(),
    operations: operationResults,
    marks: __DEV__ ? (window.__VUACT_BENCH_MARKS__ ?? {}) : {},
    errors,
  };

  return result;
}

async function runOperation(
  operationName: OperationName,
  config: BenchConfig
): Promise<BenchOperationResult> {
  const operation = operations[operationName];
  const durations: number[] = [];
  const checks: BenchOperationResult['checks'] = [];
  const heaps: HeapDelta[] = [];
  const errors: OperationError[] = [];
  const context = {
    waitForStableDom,
    waitForCondition,
  };

  try {
    for (let i = 0; i < config.warmup; i++) {
      await operation.prepare?.(context);
      await operation.execute(context);
    }

    for (let i = 0; i < config.iterations; i++) {
      await operation.prepare?.(context);

      const beforeHeap = captureHeap();
      await emitProfileEvent('start', operationName, i + 1);
      performance.mark(`vuact-bench:${operationName}:${i + 1}:start`);
      const startedAt = performance.now();

      try {
        await operation.execute(context);
        durations.push(performance.now() - startedAt);
      } finally {
        performance.mark(`vuact-bench:${operationName}:${i + 1}:end`);
        await emitProfileEvent('end', operationName, i + 1);
      }

      const afterHeap = captureHeap();
      const check = operation.check();

      checks.push(check);
      heaps.push(diffHeap(beforeHeap, afterHeap));

      if (!check.ok) {
        errors.push({
          message: `操作 ${operationName} 第 ${i + 1} 次校验失败`,
        });
      }
    }
  } catch (error) {
    errors.push(toOperationError(error));
  }

  return {
    name: operationName,
    status: errors.length === 0 ? 'passed' : 'failed',
    duration: aggregateDurations(durations),
    checks,
    heap: heaps,
    errors,
  };
}

async function emitProfileEvent(
  phase: BenchProfileEvent['phase'],
  operation: OperationName,
  iteration: number
) {
  await window.__VUACT_BENCH_PROFILE_EVENT__?.({
    phase,
    operation,
    iteration,
  });
}

function createFailedOperation(
  name: OperationName,
  errors: OperationError[]
): BenchOperationResult {
  return {
    name,
    status: 'failed',
    duration: aggregateDurations([]),
    checks: [],
    heap: [],
    errors:
      errors.length > 0
        ? errors
        : [
            {
              message: `未知 benchmark 操作: ${name}。支持项: ${DEFAULT_OPERATIONS.join(
                ', '
              )}`,
            },
          ],
  };
}

async function waitForElement(selector: string) {
  const timeoutAt = Date.now() + 5000;

  while (!document.querySelector(selector)) {
    if (Date.now() > timeoutAt) {
      throw new Error(`等待元素超时: ${selector}`);
    }

    await waitForStableDom();
  }
}

async function waitForStableDom() {
  await nextAnimationFrame();
  await nextAnimationFrame();
  await new Promise((resolve) => setTimeout(resolve, 0));
}

async function waitForCondition(predicate: () => boolean) {
  const timeoutAt = performance.now() + 5000;

  while (!predicate()) {
    if (performance.now() > timeoutAt) {
      throw new Error('等待 benchmark DOM 条件达成超时');
    }

    await waitForStableDom();
  }
}

function nextAnimationFrame() {
  return new Promise<void>((resolve) => {
    requestAnimationFrame(() => resolve());
  });
}

function parsePositiveInteger(value: string | null, fallback: number) {
  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed <= 0) {
    return fallback;
  }

  return parsed;
}

function parseNonNegativeInteger(value: string | null, fallback: number) {
  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed < 0) {
    return fallback;
  }

  return parsed;
}
