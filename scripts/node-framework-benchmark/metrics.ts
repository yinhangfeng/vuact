export interface DurationStats {
  samples: number[];
  mean: number;
  median: number;
  min: number;
  max: number;
  p95: number;
  medianAbsoluteDeviation: number;
  relativeMedianAbsoluteDeviation: number;
  outlierCount: number;
}

export interface OperationError {
  message: string;
  stack?: string;
}

export interface RuntimeComparison {
  operation: string;
  react?: DurationStats;
  vuact?: DurationStats;
  ratio?: {
    mean: number;
    median: number;
    p95: number;
  };
  status: 'ok' | 'missing-react' | 'missing-vuact';
}

export function aggregateDurations(samples: number[]): DurationStats {
  const sorted = [...samples].sort((a, b) => a - b);
  const count = sorted.length;

  if (count === 0) {
    return {
      samples: [],
      mean: 0,
      median: 0,
      min: 0,
      max: 0,
      p95: 0,
      medianAbsoluteDeviation: 0,
      relativeMedianAbsoluteDeviation: 0,
      outlierCount: 0,
    };
  }

  const median = percentile(sorted, 50);
  const deviations = samples
    .map((value) => Math.abs(value - median))
    .sort((a, b) => a - b);
  const medianAbsoluteDeviation = percentile(deviations, 50);
  const outlierThreshold = medianAbsoluteDeviation * 6;

  return {
    samples,
    mean: samples.reduce((sum, value) => sum + value, 0) / count,
    median,
    min: sorted[0]!,
    max: sorted[count - 1]!,
    p95: percentile(sorted, 95),
    medianAbsoluteDeviation,
    relativeMedianAbsoluteDeviation: safeRatio(medianAbsoluteDeviation, median),
    outlierCount:
      medianAbsoluteDeviation === 0
        ? 0
        : samples.filter((value) => Math.abs(value - median) > outlierThreshold)
            .length,
  };
}

export function compareRuntimeStats(input: {
  react: Record<string, DurationStats | undefined>;
  vuact: Record<string, DurationStats | undefined>;
}): Record<string, RuntimeComparison> {
  const operations = new Set([
    ...Object.keys(input.react),
    ...Object.keys(input.vuact),
  ]);
  const comparison: Record<string, RuntimeComparison> = {};

  for (const operation of operations) {
    const react = input.react[operation];
    const vuact = input.vuact[operation];
    comparison[operation] = {
      operation,
      react,
      vuact,
      ratio:
        react && vuact
          ? {
              mean: safeRatio(vuact.mean, react.mean),
              median: safeRatio(vuact.median, react.median),
              p95: safeRatio(vuact.p95, react.p95),
            }
          : undefined,
      status: react ? (vuact ? 'ok' : 'missing-vuact') : 'missing-react',
    };
  }

  return comparison;
}

export function toOperationError(error: unknown): OperationError {
  if (error instanceof Error) {
    return {
      message: error.message,
      stack: error.stack,
    };
  }
  return {
    message: String(error),
  };
}

export function safeRatio(value: number, baseline: number) {
  return baseline === 0 ? 0 : value / baseline;
}

function percentile(sorted: number[], percentileValue: number) {
  if (sorted.length === 0) {
    return 0;
  }

  const index = Math.ceil((percentileValue / 100) * sorted.length) - 1;
  return sorted[Math.min(Math.max(index, 0), sorted.length - 1)]!;
}
