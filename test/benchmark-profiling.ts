export type BenchmarkProfilingSnapshot = Record<string, number>;

const defaultCounters = [
  'elementToVNode.total',
  'elementToVNode.native',
  'elementToVNode.reactComponent',
  'reactComponentElementToVNode.calls',
  'reactComponentElementToVNode.withKey',
  'reactComponentElementToVNode.cacheHit',
  'reactComponentElementToVNode.cacheMiss',
  'elementToVNode.array',
  'elementToVNode.iterator',
  'memo.compare.calls',
  'memo.compare.skipped',
  'memo.compare.refChanged',
  'memo.compare.propsChanged',
  'reactToVue.beforeUpdate',
  'reactToVue.beforeUpdate.directElement',
  'reactToVue.beforeUpdate.elementRef',
  'reactToVue.beforeUpdate.internal',
  'functionBeforeUpdate.contextRef',
  'functionBeforeUpdate.memoCompare',
  'functionBeforeUpdate.applyProps',
  'functionBeforeUpdate.pendingEffects',
  'functionBeforeUpdate.renderSkipped',
  'reactToVue.renderSkipped',
  'reactToVue.skipRender.calls',
  'style.toVue.calls',
  'style.toVue.reused',
  'style.toVue.created',
  'renderer.patchProp.calls',
  'renderer.patchProp.className',
  'renderer.patchProp.style',
  'renderer.patchProp.event',
  'renderer.patchProp.alias',
  'event.proxy.created',
  'event.proxy.reused',
] as const;

let enabled = false;
let snapshot: BenchmarkProfilingSnapshot = {};

export function enableBenchmarkProfiling() {
  enabled = true;
  snapshot = createEmptySnapshot();
  publishSnapshot();
}

export function disableBenchmarkProfiling() {
  enabled = false;
  (globalThis as any).__VUACT_BENCH_RECORD__ = undefined;
}

export function resetBenchmarkProfilingMarks() {
  snapshot = enabled ? createEmptySnapshot() : {};
  publishSnapshot();
}

export function getBenchmarkProfilingSnapshot(): BenchmarkProfilingSnapshot {
  return { ...snapshot };
}

function createEmptySnapshot(): BenchmarkProfilingSnapshot {
  const counters: BenchmarkProfilingSnapshot = {};
  for (const name of defaultCounters) {
    counters[name] = 0;
  }
  return counters;
}

function publishSnapshot() {
  (globalThis as any).__VUACT_BENCH_MARKS__ = snapshot;
  (globalThis as any).__VUACT_BENCH_RECORD__ = enabled
    ? (name: string, amount = 1) => {
        snapshot[name] = (snapshot[name] ?? 0) + amount;
      }
    : undefined;
}
