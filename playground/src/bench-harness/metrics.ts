export interface HeapSample {
  status: 'available' | 'unavailable';
  usedJSHeapSize?: number;
  totalJSHeapSize?: number;
  jsHeapSizeLimit?: number;
  reason?: string;
}

export interface HeapDelta {
  status: 'available' | 'unavailable';
  before: HeapSample;
  after: HeapSample;
  usedJSHeapDelta?: number;
}

export interface DurationStats {
  samples: number[];
  mean: number;
  median: number;
  min: number;
  max: number;
  p95: number;
}

export interface OperationError {
  message: string;
  stack?: string;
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
    };
  }

  return {
    samples,
    mean: samples.reduce((sum, value) => sum + value, 0) / count,
    median: percentile(sorted, 50),
    min: sorted[0]!,
    max: sorted[count - 1]!,
    p95: percentile(sorted, 95),
  };
}

export function captureHeap(): HeapSample {
  const memory = (performance as any).memory;

  if (!memory) {
    return {
      status: 'unavailable',
      reason: 'performance.memory 不可用',
    };
  }

  return {
    status: 'available',
    usedJSHeapSize: memory.usedJSHeapSize,
    totalJSHeapSize: memory.totalJSHeapSize,
    jsHeapSizeLimit: memory.jsHeapSizeLimit,
  };
}

export function diffHeap(before: HeapSample, after: HeapSample): HeapDelta {
  if (
    before.status === 'available' &&
    after.status === 'available' &&
    before.usedJSHeapSize !== undefined &&
    after.usedJSHeapSize !== undefined
  ) {
    return {
      status: 'available',
      before,
      after,
      usedJSHeapDelta: after.usedJSHeapSize - before.usedJSHeapSize,
    };
  }

  return {
    status: 'unavailable',
    before,
    after,
  };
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

function percentile(sorted: number[], percentileValue: number) {
  if (sorted.length === 0) {
    return 0;
  }

  const index = Math.ceil((percentileValue / 100) * sorted.length) - 1;
  return sorted[Math.min(Math.max(index, 0), sorted.length - 1)]!;
}
