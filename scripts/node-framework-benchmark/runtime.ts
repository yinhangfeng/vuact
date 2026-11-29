import type { HostCounters, HostSnapshot } from './host';
import type {
  BenchmarkAction,
  BenchmarkState,
  WorkloadController,
} from './workload';

export interface RuntimeOptions {
  seed?: number;
  profile?: boolean;
}

export interface BenchmarkRuntime {
  runtime: 'react' | 'vuact' | 'vue-jsx';
  controller: WorkloadController;
  renderInitial(): Promise<void>;
  dispatch(action: BenchmarkAction): Promise<void>;
  getState(): BenchmarkState;
  snapshot(): HostSnapshot;
  resetCounters(): void;
  snapshotCounters(): HostCounters;
  resetMarks(): void;
  readMarks(): Record<string, number>;
  dispose(): void;
}

export function createEmptyMarks() {
  return {
    'elementToVNode.total': 0,
    'elementToVNode.native': 0,
    'elementToVNode.reactComponent': 0,
    'elementToVNode.array': 0,
    'elementToVNode.iterator': 0,
    'memo.compare.calls': 0,
    'memo.compare.skipped': 0,
    'memo.compare.refChanged': 0,
    'memo.compare.propsChanged': 0,
    'reactToVue.beforeUpdate': 0,
    'reactToVue.renderSkipped': 0,
    'style.toVue.calls': 0,
    'style.toVue.reused': 0,
    'style.toVue.created': 0,
    'renderer.patchProp.calls': 0,
    'renderer.patchProp.className': 0,
    'renderer.patchProp.style': 0,
    'renderer.patchProp.event': 0,
    'renderer.patchProp.alias': 0,
    'event.proxy.created': 0,
    'event.proxy.reused': 0,
  };
}

export function installVuactGlobals(profile: boolean) {
  (globalThis as any).__DEV__ = profile;
  (globalThis as any).__TEST_SCHEDULER__ = false;
}

export function installMarkRecorder(profile: boolean) {
  let marks: Record<string, number> = profile ? createEmptyMarks() : {};
  let timings: Record<string, { count: number; totalMs: number }> = {};

  function publish() {
    (globalThis as any).__VUACT_BENCH_MARKS__ = marks;
    (globalThis as any).__VUACT_BENCH_TIMINGS__ = timings;
    (globalThis as any).__VUACT_BENCH_RECORD__ = profile
      ? (name: string, amount = 1) => {
          marks[name] = (marks[name] ?? 0) + amount;
        }
      : undefined;
    (globalThis as any).__VUACT_BENCH_TIMING__ = profile
      ? (name: string, ms: number) => {
          const t = timings[name] ?? { count: 0, totalMs: 0 };
          t.count += 1;
          t.totalMs += ms;
          timings[name] = t;
        }
      : undefined;
  }

  publish();

  return {
    reset() {
      marks = profile ? createEmptyMarks() : {};
      timings = {};
      publish();
    },
    read() {
      return { ...marks };
    },
    readTimings() {
      return Object.fromEntries(
        Object.entries(timings).map(([k, v]) => [
          k,
          { count: v.count, totalMs: v.totalMs },
        ])
      );
    },
    dispose() {
      (globalThis as any).__VUACT_BENCH_RECORD__ = undefined;
      (globalThis as any).__VUACT_BENCH_TIMING__ = undefined;
    },
  };
}
