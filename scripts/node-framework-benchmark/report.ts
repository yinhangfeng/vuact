import type { HostCounters } from './host';
import type {
  DurationStats,
  OperationError,
  RuntimeComparison,
} from './metrics';
import type { CpuProfileArtifact } from './cpu-profiler';
import type { OperationCheck } from './workload';
import { DEFAULT_OPERATIONS, type BenchmarkOperation } from './workload';

export interface NodeBenchmarkOptions {
  operations: BenchmarkOperation[];
  iterations: number;
  warmup: number;
  seed: number;
  json?: string;
  markdown?: string;
  cpuProfileDir?: string;
  profile: boolean;
  abab?: AbabInputPaths;
}

export interface AbabInputPaths {
  before1?: string;
  after1?: string;
  before2?: string;
  after2?: string;
}

export interface RuntimeOperationReport {
  operation: BenchmarkOperation;
  duration: DurationStats;
  hostCounters: Partial<HostCounters>;
  hostCounterSamples?: Partial<HostCounters>[];
  marks?: Record<string, number>;
  profiles?: CpuProfileArtifact[];
  checks: OperationCheck[];
  errors: OperationError[];
}

export interface RuntimeReport {
  runtime: 'react' | 'vuact' | 'vue-jsx';
  operations: Partial<Record<BenchmarkOperation, RuntimeOperationReport>>;
}

export interface NodeBenchmarkReport {
  kind: 'node-framework-benchmark';
  environment: Record<string, unknown>;
  config: NodeBenchmarkOptions;
  runtimes: {
    react: RuntimeReport;
    vuact: RuntimeReport;
    'vue-jsx'?: RuntimeReport;
  };
  comparison: Record<string, RuntimeComparison>;
  errors: OperationError[];
}

export interface AbabSummary {
  kind: 'node-framework-abab-summary';
  operations: Record<
    string,
    {
      before1: number;
      after1: number;
      before2: number;
      after2: number;
      beforeAverage: number;
      afterAverage: number;
      afterToBeforeRatio: number;
      status: 'improvement' | 'regression' | 'neutral' | 'invalid';
    }
  >;
}

export function summarizeAbabReports(input: {
  before1: NodeBenchmarkReport;
  after1: NodeBenchmarkReport;
  before2: NodeBenchmarkReport;
  after2: NodeBenchmarkReport;
}): AbabSummary {
  const operations = new Set([
    ...input.before1.config.operations,
    ...input.after1.config.operations,
    ...input.before2.config.operations,
    ...input.after2.config.operations,
  ]);
  const summary: AbabSummary = {
    kind: 'node-framework-abab-summary',
    operations: {},
  };

  for (const operation of operations) {
    const before1 = vuactMedian(input.before1, operation);
    const after1 = vuactMedian(input.after1, operation);
    const before2 = vuactMedian(input.before2, operation);
    const after2 = vuactMedian(input.after2, operation);
    const beforeAverage = (before1 + before2) / 2;
    const afterAverage = (after1 + after2) / 2;
    const hasAllSamples = [
      input.before1,
      input.after1,
      input.before2,
      input.after2,
    ].every((report) => hasVuactOperation(report, operation));
    const afterToBeforeRatio = hasAllSamples
      ? safeReportRatio(afterAverage, beforeAverage)
      : 0;
    summary.operations[operation] = {
      before1,
      after1,
      before2,
      after2,
      beforeAverage,
      afterAverage,
      afterToBeforeRatio,
      status:
        !hasAllSamples || beforeAverage === 0
          ? 'invalid'
          : afterToBeforeRatio < 0.98
            ? 'improvement'
            : afterToBeforeRatio > 1.02
              ? 'regression'
              : 'neutral',
    };
  }

  return summary;
}

export function renderAbabMarkdownReport(summary: AbabSummary) {
  const lines = [
    '# Node-only Framework ABAB Summary',
    '',
    '| Operation | A1 before | B1 after | A2 before | B2 after | After / Before | Status |',
    '| --- | ---: | ---: | ---: | ---: | ---: | --- |',
  ];

  for (const [operation, item] of Object.entries(summary.operations)) {
    lines.push(
      `| ${operation} | ${formatNumber(item.before1)} | ${formatNumber(
        item.after1
      )} | ${formatNumber(item.before2)} | ${formatNumber(
        item.after2
      )} | ${formatNumber(item.afterToBeforeRatio)} | ${item.status} |`
    );
  }

  return `${lines.join('\n')}\n`;
}

export function parseNodeBenchmarkArgs(argv: string[]): NodeBenchmarkOptions {
  const options: NodeBenchmarkOptions = {
    operations: [...DEFAULT_OPERATIONS],
    iterations: 20,
    warmup: 1,
    seed: 1,
    profile: false,
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index]!;
    switch (arg) {
      case '--':
        break;
      case '--ops':
      case '--operations':
        options.operations = parseOperations(readValue(argv, ++index, arg));
        break;
      case '--iterations':
        options.iterations = parsePositiveInteger(
          readValue(argv, ++index, arg),
          arg
        );
        break;
      case '--warmup':
        options.warmup = parseNonNegativeInteger(
          readValue(argv, ++index, arg),
          arg
        );
        break;
      case '--seed':
        options.seed = parsePositiveInteger(readValue(argv, ++index, arg), arg);
        break;
      case '--json':
        options.json = readValue(argv, ++index, arg);
        break;
      case '--markdown':
        options.markdown = readValue(argv, ++index, arg);
        break;
      case '--cpu-profile':
        options.cpuProfileDir = readValue(argv, ++index, arg);
        break;
      case '--abab-before1':
        options.abab = options.abab ?? {};
        options.abab.before1 = readValue(argv, ++index, arg);
        break;
      case '--abab-after1':
        options.abab = options.abab ?? {};
        options.abab.after1 = readValue(argv, ++index, arg);
        break;
      case '--abab-before2':
        options.abab = options.abab ?? {};
        options.abab.before2 = readValue(argv, ++index, arg);
        break;
      case '--abab-after2':
        options.abab = options.abab ?? {};
        options.abab.after2 = readValue(argv, ++index, arg);
        break;
      case '--profile':
        options.profile = true;
        break;
      case '--help':
      case '-h':
        throw new HelpRequestedError();
      default:
        throw new Error(`Unknown option: ${arg}`);
    }
  }

  return options;
}

export function renderMarkdownReport(report: NodeBenchmarkReport) {
  const hasVueJsx = !!report.runtimes['vue-jsx'];
  const lines = [
    '# Node-only Framework Benchmark',
    '',
    `Kind: \`${report.kind}\``,
    '',
    hasVueJsx
      ? '| Operation | React median | Vuact median | Vue JSX median | Vuact vs React ratio | Vue JSX vs React ratio | Status |'
      : '| Operation | React median | Vuact median | Ratio | Status |',
    hasVueJsx
      ? '| --- | ---: | ---: | ---: | ---: | ---: | --- |'
      : '| --- | ---: | ---: | ---: | --- |',
  ];

  for (const operation of report.config.operations) {
    const comparison = report.comparison[operation];
    const react = comparison?.react;
    const vuact = comparison?.vuact;
    const vueJsx = hasVueJsx
      ? report.runtimes['vue-jsx']?.operations[operation]?.duration
      : undefined;
    const vuactRatio =
      react?.median && vuact?.median ? vuact.median / react.median : undefined;
    const vueJsxRatio =
      react?.median && vueJsx?.median
        ? vueJsx.median / react.median
        : undefined;
    const status = operationStatus(
      report.runtimes.react.operations[operation],
      report.runtimes.vuact.operations[operation],
      report.runtimes['vue-jsx']?.operations[operation]
    );
    if (hasVueJsx) {
      lines.push(
        `| ${operation} | ${formatNumber(react?.median)} | ${formatNumber(
          vuact?.median
        )} | ${formatNumber(vueJsx?.median)} | ${formatNumber(vuactRatio)} | ${formatNumber(vueJsxRatio)} | ${status} |`
      );
    } else {
      lines.push(
        `| ${operation} | ${formatNumber(react?.median)} | ${formatNumber(
          vuact?.median
        )} | ${formatNumber(comparison?.ratio?.median)} | ${status} |`
      );
    }
  }

  lines.push('', '## Host Counters', '');
  const runtimesToShow = [report.runtimes.react, report.runtimes.vuact];
  if (report.runtimes['vue-jsx']) {
    runtimesToShow.push(report.runtimes['vue-jsx']);
  }
  for (const runtime of runtimesToShow) {
    lines.push(`### ${runtime.runtime}`);
    for (const operation of report.config.operations) {
      const item = runtime.operations[operation];
      if (!item) {
        continue;
      }
      lines.push(
        `- ${operation}: ${Object.entries(item.hostCounters)
          .map(([key, value]) => `${key}=${value}`)
          .join(', ')}`
      );
    }
    lines.push('');
  }

  lines.push(
    '## Stability',
    '',
    '| Operation | React MAD | React MAD % | React outliers | Vuact MAD | Vuact MAD % | Vuact outliers | Stability status |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |'
  );
  for (const operation of report.config.operations) {
    const react = report.runtimes.react.operations[operation]?.duration;
    const vuact = report.runtimes.vuact.operations[operation]?.duration;
    lines.push(
      `| ${operation} | ${formatNumber(
        react?.medianAbsoluteDeviation
      )} | ${formatPercent(
        react?.relativeMedianAbsoluteDeviation
      )} | ${react?.outlierCount ?? 0} | ${formatNumber(
        vuact?.medianAbsoluteDeviation
      )} | ${formatPercent(
        vuact?.relativeMedianAbsoluteDeviation
      )} | ${vuact?.outlierCount ?? 0} | ${stabilityStatus(react, vuact)} |`
    );
  }
  lines.push('');

  const profiles = collectProfileArtifacts(report);
  if (profiles.length > 0) {
    lines.push(
      '## CPU Profiles',
      '',
      '- CPU profiling perturbs timing; interpret profiled samples together with profiling-off benchmark results.',
      ''
    );
    for (const artifact of profiles) {
      lines.push(
        `- ${artifact.runtime}/${artifact.operation} #${artifact.iteration}: \`${artifact.path}\``
      );
    }
    lines.push('');
  }

  lines.push(
    '## Limitations',
    '',
    '- Node-only results isolate framework overhead by rendering into a plain JavaScript host tree.',
    '- This benchmark does not represent browser DOM performance, layout, paint, real event dispatch, or Playwright/Chrome profiling behavior.',
    '- Use browser benchmark and Chrome traces before drawing user-visible performance conclusions.'
  );

  return `${lines.join('\n')}\n`;
}

export function renderHelp() {
  return [
    'Usage: pnpm benchmark:node-framework -- [options]',
    '',
    'Options:',
    '  --ops run,add,update,select,delete,clear',
    '  --iterations <number>  default: 20',
    '  --warmup <number>',
    '  --seed <number>',
    '  --json <path>',
    '  --markdown <path>',
    '  --cpu-profile <dir>',
    '  --profile',
    '  --abab-before1 <path>',
    '  --abab-after1 <path>',
    '  --abab-before2 <path>',
    '  --abab-after2 <path>',
  ].join('\n');
}

export class HelpRequestedError extends Error {
  constructor() {
    super('Help requested');
  }
}

function parseOperations(raw: string): BenchmarkOperation[] {
  const operations = raw
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);
  for (const operation of operations) {
    if (!DEFAULT_OPERATIONS.includes(operation as BenchmarkOperation)) {
      throw new Error(`Unknown operation: ${operation}`);
    }
  }
  return operations as BenchmarkOperation[];
}

function readValue(argv: string[], index: number, option: string) {
  const value = argv[index];
  if (!value) {
    throw new Error(`Missing value for ${option}`);
  }
  return value;
}

function parsePositiveInteger(raw: string, option: string) {
  const value = Number(raw);
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`${option} must be a positive integer`);
  }
  return value;
}

function parseNonNegativeInteger(raw: string, option: string) {
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 0) {
    throw new Error(`${option} must be a non-negative integer`);
  }
  return value;
}

function operationStatus(
  react: RuntimeOperationReport | undefined,
  vuact: RuntimeOperationReport | undefined,
  vueJsx: RuntimeOperationReport | undefined
) {
  const errors = [
    ...(react?.errors ?? []),
    ...(vuact?.errors ?? []),
    ...(vueJsx?.errors ?? []),
  ];
  const checks = [
    ...(react?.checks ?? []),
    ...(vuact?.checks ?? []),
    ...(vueJsx?.checks ?? []),
  ];
  if (errors.length > 0) {
    return 'error';
  }
  return checks.every((check) => check.ok) ? 'ok' : 'failed-check';
}

function hasVuactOperation(report: NodeBenchmarkReport, operation: string) {
  return (
    report.runtimes.vuact.operations[operation as BenchmarkOperation] != null
  );
}

function vuactMedian(report: NodeBenchmarkReport, operation: string) {
  return (
    report.runtimes.vuact.operations[operation as BenchmarkOperation]?.duration
      .median ?? 0
  );
}

function safeReportRatio(value: number, baseline: number) {
  return baseline === 0 ? 0 : value / baseline;
}

function stabilityStatus(
  react: RuntimeOperationReport['duration'] | undefined,
  vuact: RuntimeOperationReport['duration'] | undefined
) {
  const durations = [react, vuact].filter((duration) => duration != null);
  if (
    durations.some(
      (duration) => duration.relativeMedianAbsoluteDeviation >= 0.1
    )
  ) {
    return 'unstable-mad';
  }
  if (durations.some((duration) => duration.outlierCount > 0)) {
    return 'unstable-outlier';
  }
  return 'stable';
}

function formatNumber(value: number | undefined) {
  return value == null ? 'n/a' : value.toFixed(2);
}

function formatPercent(value: number | undefined) {
  return value == null ? 'n/a' : `${(value * 100).toFixed(1)}%`;
}

function collectProfileArtifacts(report: NodeBenchmarkReport) {
  const artifacts: CpuProfileArtifact[] = [];
  const runtimes = [report.runtimes.react, report.runtimes.vuact];
  if (report.runtimes['vue-jsx']) {
    runtimes.push(report.runtimes['vue-jsx']);
  }
  for (const runtime of runtimes) {
    for (const operation of report.config.operations) {
      artifacts.push(...(runtime.operations[operation]?.profiles ?? []));
    }
  }
  return artifacts;
}
