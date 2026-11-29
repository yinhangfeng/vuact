import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { execFileSync } from 'node:child_process';
import {
  aggregateDurations,
  compareRuntimeStats,
  toOperationError,
} from './metrics';
import { createEmptyCounters, mergeCounters } from './host';
import type { BenchmarkRuntime, RuntimeOptions } from './runtime';
import { createReactRuntime } from './react-runtime';
import { createVuactRuntime } from './vuact-runtime';
import { createVueJsxRuntime } from './vue-jsx-runtime';
import {
  actionForOperation,
  checkOperation,
  operationExpectedRows,
  shouldPrepareWithRun,
  type BenchmarkOperation,
} from './workload';
import {
  CpuProfileError,
  createCpuProfiler,
  type BenchmarkRuntimeName,
  type CpuProfileArtifact,
  type CpuProfiler,
} from './cpu-profiler';
import type {
  NodeBenchmarkOptions,
  NodeBenchmarkReport,
  RuntimeOperationReport,
  RuntimeReport,
} from './report';
import { renderMarkdownReport } from './report';

export interface NodeBenchmarkRunnerDependencies {
  createReactRuntime?: (options: RuntimeOptions) => Promise<BenchmarkRuntime>;
  createVuactRuntime?: (options: RuntimeOptions) => Promise<BenchmarkRuntime>;
  createVueJsxRuntime?: (options: RuntimeOptions) => Promise<BenchmarkRuntime>;
  createCpuProfiler?: (
    runtime: BenchmarkRuntimeName,
    operation: BenchmarkOperation,
    options: NodeBenchmarkOptions
  ) => CpuProfiler;
}

export async function runNodeFrameworkBenchmark(
  options: NodeBenchmarkOptions,
  dependencies: NodeBenchmarkRunnerDependencies = {}
): Promise<NodeBenchmarkReport> {
  const react = await runRuntime(
    'react',
    dependencies.createReactRuntime ?? createReactRuntime,
    options,
    dependencies
  );
  const vuact = await runRuntime(
    'vuact',
    dependencies.createVuactRuntime ?? createVuactRuntime,
    options,
    dependencies
  );
  const vueJsx = await runRuntime(
    'vue-jsx',
    dependencies.createVueJsxRuntime ?? createVueJsxRuntime,
    options,
    dependencies
  );
  const comparison = compareRuntimeStats({
    react: durationMap(react),
    vuact: durationMap(vuact),
  });

  return {
    kind: 'node-framework-benchmark',
    environment: createEnvironment(),
    config: options,
    runtimes: { react, vuact, 'vue-jsx': vueJsx },
    comparison,
    errors: [],
  };
}

export async function writeNodeBenchmarkOutputs(report: NodeBenchmarkReport) {
  if (report.config.json) {
    await writeOutput(
      report.config.json,
      `${JSON.stringify(report, null, 2)}\n`
    );
  }
  if (report.config.markdown) {
    await writeOutput(report.config.markdown, renderMarkdownReport(report));
  }
}

async function runRuntime(
  runtime: BenchmarkRuntimeName,
  createRuntime: (options: RuntimeOptions) => Promise<BenchmarkRuntime>,
  options: NodeBenchmarkOptions,
  dependencies: NodeBenchmarkRunnerDependencies
): Promise<RuntimeReport> {
  const operations: RuntimeReport['operations'] = {};

  for (const operation of options.operations) {
    operations[operation] = await runRuntimeOperation(
      runtime,
      createRuntime,
      operation,
      options,
      dependencies
    );
  }

  return { runtime, operations };
}

async function runRuntimeOperation(
  runtime: BenchmarkRuntimeName,
  createRuntime: (options: RuntimeOptions) => Promise<BenchmarkRuntime>,
  operation: BenchmarkOperation,
  options: NodeBenchmarkOptions,
  dependencies: NodeBenchmarkRunnerDependencies
): Promise<RuntimeOperationReport> {
  const samples: number[] = [];
  const hostCounters = createEmptyCounters();
  const hostCounterSamples = [];
  const profiles: CpuProfileArtifact[] = [];
  let marks: Record<string, number> | undefined =
    runtime === 'vuact' && options.profile ? {} : undefined;
  const checks: RuntimeOperationReport['checks'] = [];
  const errors: RuntimeOperationReport['errors'] = [];
  const profiler =
    options.cpuProfileDir == null
      ? undefined
      : (dependencies.createCpuProfiler ?? defaultCpuProfiler)(
          runtime,
          operation,
          options
        );

  for (
    let iteration = 0;
    iteration < options.warmup + options.iterations;
    iteration += 1
  ) {
    const measured = iteration >= options.warmup;
    const benchmarkRuntime = await createRuntime({
      seed: options.seed,
      profile: runtime === 'vuact' && options.profile,
    });

    try {
      await benchmarkRuntime.renderInitial();
      await prepareOperation(benchmarkRuntime, operation);
      benchmarkRuntime.resetCounters();
      benchmarkRuntime.resetMarks();

      let duration = 0;
      if (measured && profiler) {
        const profiled = await profiler.profile(
          {
            runtime,
            operation,
            iteration: iteration - options.warmup + 1,
          },
          async () => {
            const startedAt = performance.now();
            try {
              await executeOperation(benchmarkRuntime, operation);
            } finally {
              duration = performance.now() - startedAt;
            }
          }
        );
        profiles.push(profiled.artifact);
      } else {
        const startedAt = performance.now();
        await executeOperation(benchmarkRuntime, operation);
        duration = performance.now() - startedAt;
      }

      const snapshot = benchmarkRuntime.snapshot();
      const operationChecks = checkOperation(operation, snapshot, {
        expectedRows: operationExpectedRows(operation),
        selectedId: benchmarkRuntime.getState().selected ?? undefined,
      });

      if (measured) {
        samples.push(duration);
        checks.push(...operationChecks);
        const counters = benchmarkRuntime.snapshotCounters();
        mergeCounters(hostCounters, counters);
        hostCounterSamples.push(counters);
        if (marks) {
          marks = mergeMarks(marks, benchmarkRuntime.readMarks());
        }
      }
    } catch (error) {
      collectOperationErrors(error, profiles, errors);
    } finally {
      benchmarkRuntime.dispose();
    }
  }

  return {
    operation,
    duration: aggregateDurations(samples),
    hostCounters,
    hostCounterSamples,
    marks,
    profiles: profiles.length > 0 ? profiles : undefined,
    checks,
    errors,
  };
}

async function prepareOperation(
  runtime: BenchmarkRuntime,
  operation: BenchmarkOperation
) {
  if (shouldPrepareWithRun(operation)) {
    await runtime.dispatch({ type: 'run' });
  }
}

async function executeOperation(
  runtime: BenchmarkRuntime,
  operation: BenchmarkOperation
) {
  await runtime.dispatch(actionForOperation(operation, runtime.getState()));
}

function durationMap(runtime: RuntimeReport) {
  const durations: Record<string, ReturnType<typeof aggregateDurations>> = {};
  for (const [operation, item] of Object.entries(runtime.operations)) {
    durations[operation] = item!.duration;
  }
  return durations;
}

function mergeMarks(
  target: Record<string, number>,
  source: Record<string, number>
) {
  for (const [key, value] of Object.entries(source)) {
    target[key] = (target[key] ?? 0) + value;
  }
  return target;
}

function defaultCpuProfiler(
  _runtime: BenchmarkRuntimeName,
  _operation: BenchmarkOperation,
  options: NodeBenchmarkOptions
) {
  return createCpuProfiler({ outputDir: options.cpuProfileDir! });
}

function collectOperationErrors(
  error: unknown,
  profiles: CpuProfileArtifact[],
  errors: RuntimeOperationReport['errors']
) {
  if (error instanceof CpuProfileError) {
    if (error.artifact) {
      profiles.push(error.artifact);
    }
    for (const item of error.errors) {
      errors.push(toOperationError(item));
    }
    return;
  }
  errors.push(toOperationError(error));
}

async function writeOutput(path: string, content: string) {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, content);
}

function createEnvironment() {
  return {
    node: process.version,
    platform: process.platform,
    arch: process.arch,
    gitCommit: readGitCommit(),
  };
}

function readGitCommit() {
  try {
    return execFileSync('git', ['rev-parse', '--short', 'HEAD'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return 'unknown';
  }
}
