import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { describe, expect, it } from 'vitest';
import {
  createHostRoot,
  createHostOperations,
  findElementsByType,
  snapshotHostTree,
} from '../node-framework-benchmark/host';
import {
  aggregateDurations,
  compareRuntimeStats,
} from '../node-framework-benchmark/metrics';
import {
  DEFAULT_OPERATIONS,
  buildRows,
  checkOperation,
  createInitialState,
  reduceState,
} from '../node-framework-benchmark/workload';
import {
  parseNodeBenchmarkArgs,
  renderAbabMarkdownReport,
  renderMarkdownReport,
  summarizeAbabReports,
} from '../node-framework-benchmark/report';
import { createCpuProfiler } from '../node-framework-benchmark/cpu-profiler';
import { runNodeFrameworkBenchmark } from '../node-framework-benchmark/runner';
import { createReactRuntime } from '../node-framework-benchmark/react-runtime';
import { createVuactRuntime } from '../node-framework-benchmark/vuact-runtime';
import { createVueJsxRuntime } from '../node-framework-benchmark/vue-jsx-runtime';

const execFileAsync = promisify(execFile);

describe('node framework benchmark host tree', () => {
  it('records symmetric host operations and exposes a readonly snapshot', () => {
    const root = createHostRoot();
    const host = createHostOperations(root);
    const div = host.createElement('div');
    const text = host.createText('hello');

    host.patchProp(div, 'id', undefined, 'app');
    host.insert(div, root, null);
    host.insert(text, div, null);
    host.setText(text, 'hello!');
    host.setElementText(div, 'replaced');

    const snapshot = snapshotHostTree(root);

    expect(snapshot).toEqual({
      kind: 'root',
      children: [
        {
          kind: 'element',
          type: 'div',
          props: { id: 'app' },
          children: [{ kind: 'text', text: 'replaced' }],
        },
      ],
    });
    expect(host.snapshotCounters()).toMatchObject({
      createElement: 1,
      createText: 2,
      insert: 3,
      patchProp: 1,
      setText: 1,
      setElementText: 1,
    });

    host.resetCounters();
    host.remove(div);
    expect(root.children).toHaveLength(0);
    expect(host.snapshotCounters().remove).toBe(1);
  });
});

describe('node framework benchmark metrics and reports', () => {
  it('defaults to 20 measured iterations for stable baseline comparisons', () => {
    expect(parseNodeBenchmarkArgs([]).iterations).toBe(20);
  });

  it('uses the browser benchmark duration semantics for mean, median, and p95', () => {
    expect(aggregateDurations([5, 1, 10, 2])).toEqual({
      samples: [5, 1, 10, 2],
      mean: 4.5,
      median: 2,
      min: 1,
      max: 10,
      p95: 10,
      medianAbsoluteDeviation: 1,
      relativeMedianAbsoluteDeviation: 0.5,
      outlierCount: 1,
    });
  });

  it('reports median absolute deviation and robust outliers for unstable samples', () => {
    expect(aggregateDurations([10, 11, 12, 13, 200])).toMatchObject({
      median: 12,
      medianAbsoluteDeviation: 1,
      relativeMedianAbsoluteDeviation: 1 / 12,
      outlierCount: 1,
    });
  });

  it('summarizes ABAB report pairs from existing benchmark JSON data', () => {
    const before1 = createReportWithVuactMedians({ run: 100, clear: 50 });
    const after1 = createReportWithVuactMedians({ run: 120, clear: 45 });
    const before2 = createReportWithVuactMedians({ run: 110, clear: 55 });
    const after2 = createReportWithVuactMedians({ run: 130, clear: 44 });

    const summary = summarizeAbabReports({ before1, after1, before2, after2 });

    expect(summary.operations.run).toMatchObject({
      beforeAverage: 105,
      afterAverage: 125,
      afterToBeforeRatio: 125 / 105,
      status: 'regression',
    });
    expect(summary.operations.clear).toMatchObject({
      beforeAverage: 52.5,
      afterAverage: 44.5,
      status: 'improvement',
    });

    expect(renderAbabMarkdownReport(summary)).toContain(
      '| run | 100.00 | 120.00 | 110.00 | 130.00 | 1.19 | regression |'
    );
  });

  it('marks ABAB summaries invalid when operations are missing or baseline is zero', () => {
    const summary = summarizeAbabReports({
      before1: createReportWithVuactMedians({ run: 0, add: 100 }),
      after1: createReportWithVuactMedians({ run: 10, clear: 50 }),
      before2: createReportWithVuactMedians({ run: 0, add: 100 }),
      after2: createReportWithVuactMedians({ run: 10, clear: 50 }),
    });

    expect(summary.operations.run).toMatchObject({
      afterToBeforeRatio: 0,
      status: 'invalid',
    });
    expect(summary.operations.add).toMatchObject({
      afterToBeforeRatio: 0,
      status: 'invalid',
    });
    expect(summary.operations.clear).toMatchObject({
      afterToBeforeRatio: 0,
      status: 'invalid',
    });
  });

  it('parses ABAB summary input paths from CLI options', () => {
    expect(
      parseNodeBenchmarkArgs([
        '--abab-before1',
        'a1.json',
        '--abab-after1',
        'b1.json',
        '--abab-before2',
        'a2.json',
        '--abab-after2',
        'b2.json',
        '--markdown',
        'abab.md',
      ])
    ).toMatchObject({
      abab: {
        before1: 'a1.json',
        after1: 'b1.json',
        before2: 'a2.json',
        after2: 'b2.json',
      },
      markdown: 'abab.md',
    });
  });

  it('renders ABAB summary from CLI input files', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'vuact-abab-'));
    const before1 = createReportWithVuactMedians({ run: 100 });
    const after1 = createReportWithVuactMedians({ run: 120 });
    const before2 = createReportWithVuactMedians({ run: 110 });
    const after2 = createReportWithVuactMedians({ run: 130 });
    const paths = {
      before1: join(dir, 'before1.json'),
      after1: join(dir, 'after1.json'),
      before2: join(dir, 'before2.json'),
      after2: join(dir, 'after2.json'),
      markdown: join(dir, 'summary.md'),
      json: join(dir, 'summary.json'),
    };
    await Promise.all([
      writeFile(paths.before1, JSON.stringify(before1)),
      writeFile(paths.after1, JSON.stringify(after1)),
      writeFile(paths.before2, JSON.stringify(before2)),
      writeFile(paths.after2, JSON.stringify(after2)),
    ]);

    await execFileAsync('pnpm', [
      'exec',
      'tsx',
      'scripts/node-framework-benchmark/cli.ts',
      '--abab-before1',
      paths.before1,
      '--abab-after1',
      paths.after1,
      '--abab-before2',
      paths.before2,
      '--abab-after2',
      paths.after2,
      '--markdown',
      paths.markdown,
      '--json',
      paths.json,
    ]);

    await expect(readFile(paths.markdown, 'utf8')).resolves.toContain(
      '| run | 100.00 | 120.00 | 110.00 | 130.00 | 1.19 | regression |'
    );
    await expect(readFile(paths.json, 'utf8')).resolves.toContain(
      '"kind": "node-framework-abab-summary"'
    );
  });

  it('parses CLI options and renders a limitations-aware markdown report', () => {
    const options = parseNodeBenchmarkArgs([
      '--',
      '--ops',
      'run,clear',
      '--iterations',
      '2',
      '--warmup',
      '1',
      '--seed',
      '7',
      '--json',
      'out.json',
      '--markdown',
      'out.md',
      '--cpu-profile',
      'profiles',
      '--profile',
    ]);

    expect(options).toMatchObject({
      operations: ['run', 'clear'],
      iterations: 2,
      warmup: 1,
      seed: 7,
      json: 'out.json',
      markdown: 'out.md',
      cpuProfileDir: 'profiles',
      profile: true,
    });

    const markdown = renderMarkdownReport({
      kind: 'node-framework-benchmark',
      environment: { node: 'v-test', platform: 'test', arch: 'x64' },
      config: options,
      runtimes: {
        react: {
          runtime: 'react',
          operations: {
            run: {
              operation: 'run',
              duration: aggregateDurations([100, 101, 102, 103, 104]),
              hostCounters: {},
              profiles: [
                {
                  type: 'cpu-profile',
                  runtime: 'react',
                  operation: 'run',
                  iteration: 1,
                  path: 'profiles/react-run-1.cpuprofile',
                },
              ],
              checks: [{ name: 'rows', ok: true }],
              errors: [],
            },
          },
        },
        vuact: {
          runtime: 'vuact',
          operations: {
            run: {
              operation: 'run',
              duration: aggregateDurations([100, 120, 140, 160, 180]),
              hostCounters: { createElement: 1 },
              marks: { 'elementToVNode.total': 3 },
              profiles: [
                {
                  type: 'cpu-profile',
                  runtime: 'vuact',
                  operation: 'run',
                  iteration: 1,
                  path: 'profiles/vuact-run-1.cpuprofile',
                },
              ],
              checks: [{ name: 'rows', ok: true }],
              errors: [],
            },
          },
        },
      },
      comparison: compareRuntimeStats({
        react: { run: aggregateDurations([100, 101, 102, 103, 104]) },
        vuact: { run: aggregateDurations([100, 120, 140, 160, 180]) },
      }),
      errors: [],
    });

    expect(markdown).toContain('| run | 102.00 | 140.00 | 1.37 | ok |');
    expect(markdown).toContain('CPU Profiles');
    expect(markdown).toContain('profiles/vuact-run-1.cpuprofile');
    expect(markdown).toContain('CPU profiling perturbs timing');
    expect(markdown).toContain('## Stability');
    expect(markdown).toContain('React MAD %');
    expect(markdown).toContain('Vuact MAD %');
    expect(markdown).toContain('Stability status');
    expect(markdown).toContain(
      '| run | 1.00 | 1.0% | 0 | 20.00 | 14.3% | 0 | unstable-mad |'
    );
    expect(markdown).toContain('Node-only');
    expect(markdown).toContain('does not represent browser DOM performance');

    const outlierOnly = renderMarkdownReport({
      kind: 'node-framework-benchmark',
      environment: {},
      config: {
        operations: ['run'],
        iterations: 3,
        warmup: 0,
        seed: 1,
        profile: false,
      },
      runtimes: {
        react: {
          runtime: 'react',
          operations: {
            run: {
              operation: 'run',
              duration: aggregateDurations([10, 10, 10]),
              hostCounters: {},
              checks: [{ name: 'rows', ok: true }],
              errors: [],
            },
          },
        },
        vuact: {
          runtime: 'vuact',
          operations: {
            run: {
              operation: 'run',
              duration: aggregateDurations([10, 11, 12, 13, 200]),
              hostCounters: {},
              checks: [{ name: 'rows', ok: true }],
              errors: [],
            },
          },
        },
      },
      comparison: compareRuntimeStats({
        react: { run: aggregateDurations([10, 10, 10]) },
        vuact: { run: aggregateDurations([10, 11, 12, 13, 200]) },
      }),
      errors: [],
    });
    expect(outlierOnly).toContain(
      '| run | 0.00 | 0.0% | 0 | 1.00 | 8.3% | 1 | unstable-outlier |'
    );
  });
});

describe('node framework benchmark CPU profiler', () => {
  it('writes one cpuprofile artifact around the measured callback', async () => {
    const calls: string[] = [];
    const writes: { path: string; content: string }[] = [];
    const profiler = createCpuProfiler({
      outputDir: 'profiles',
      sessionFactory: () => ({
        connect: () => calls.push('connect'),
        disconnect: () => calls.push('disconnect'),
        post: (method, _params, callback) => {
          calls.push(method);
          callback(
            undefined,
            method === 'Profiler.stop'
              ? { profile: { nodes: [], samples: [], timeDeltas: [] } }
              : {}
          );
        },
      }),
      writeFile: async (path, content) => {
        writes.push({ path, content });
      },
    });

    const result = await profiler.profile(
      { runtime: 'vuact', operation: 'select', iteration: 2 },
      async () => 'done'
    );

    expect(result.result).toBe('done');
    expect(result.artifact).toEqual({
      type: 'cpu-profile',
      runtime: 'vuact',
      operation: 'select',
      iteration: 2,
      path: 'profiles/vuact-select-2.cpuprofile',
    });
    expect(calls).toEqual([
      'connect',
      'Profiler.enable',
      'Profiler.start',
      'Profiler.stop',
      'disconnect',
    ]);
    expect(JSON.parse(writes[0]!.content)).toEqual({
      nodes: [],
      samples: [],
      timeDeltas: [],
    });
  });

  it('still stops and writes a profile when the measured callback throws', async () => {
    const writes: string[] = [];
    const profiler = createCpuProfiler({
      outputDir: 'profiles',
      sessionFactory: () => ({
        connect: () => {},
        disconnect: () => {},
        post: (method, _params, callback) => {
          callback(
            undefined,
            method === 'Profiler.stop' ? { profile: { nodes: [] } } : {}
          );
        },
      }),
      writeFile: async (path) => {
        writes.push(path);
      },
    });

    await expect(
      profiler.profile(
        { runtime: 'react', operation: 'delete', iteration: 1 },
        async () => {
          throw new Error('operation failed');
        }
      )
    ).rejects.toThrow('operation failed');

    expect(writes).toEqual(['profiles/react-delete-1.cpuprofile']);
  });
});

describe('node framework benchmark runner CPU profiles', () => {
  it('profiles only measured runtime-operation iterations', async () => {
    const profileEvents: string[] = [];
    const executionLog: string[] = [];
    const options = parseNodeBenchmarkArgs([
      '--ops',
      'clear',
      '--iterations',
      '2',
      '--warmup',
      '1',
      '--cpu-profile',
      'profiles',
    ]);

    const report = await runNodeFrameworkBenchmark(options, {
      createReactRuntime: async () => createFakeRuntime('react', executionLog),
      createVuactRuntime: async () => createFakeRuntime('vuact', executionLog),
      createVueJsxRuntime: async () =>
        createFakeRuntime('vue-jsx', executionLog),
      createCpuProfiler: (runtime, operation) => ({
        profile: async (event, callback) => {
          profileEvents.push(
            `${event.runtime}-${event.operation}-${event.iteration}`
          );
          executionLog.push(
            `profile-start:${runtime}:${operation}:${event.iteration}`
          );
          const result = await callback();
          executionLog.push(
            `profile-stop:${runtime}:${operation}:${event.iteration}`
          );
          return {
            result,
            artifact: {
              type: 'cpu-profile',
              runtime: event.runtime,
              operation: event.operation,
              iteration: event.iteration,
              path: `profiles/${event.runtime}-${event.operation}-${event.iteration}.cpuprofile`,
            },
          };
        },
      }),
    });

    expect(profileEvents).toEqual([
      'react-clear-1',
      'react-clear-2',
      'vuact-clear-1',
      'vuact-clear-2',
      'vue-jsx-clear-1',
      'vue-jsx-clear-2',
    ]);
    expect(report.runtimes.react.operations.clear?.profiles).toEqual([
      {
        type: 'cpu-profile',
        runtime: 'react',
        operation: 'clear',
        iteration: 1,
        path: 'profiles/react-clear-1.cpuprofile',
      },
      {
        type: 'cpu-profile',
        runtime: 'react',
        operation: 'clear',
        iteration: 2,
        path: 'profiles/react-clear-2.cpuprofile',
      },
    ]);
    expect(report.runtimes.vuact.operations.clear?.profiles).toHaveLength(2);
    expect(report.runtimes['vue-jsx']?.operations.clear?.profiles).toHaveLength(
      2
    );
    expect(executionLog.indexOf('dispatch:react:run')).toBeLessThan(
      executionLog.indexOf('profile-start:react:clear:1')
    );
    expect(executionLog.lastIndexOf('snapshot:react')).toBeGreaterThan(
      executionLog.indexOf('profile-stop:react:clear:1')
    );
  });
});

describe('node framework benchmark workload', () => {
  it('builds deterministic rows and applies core keyed operations', () => {
    expect(DEFAULT_OPERATIONS).toEqual([
      'run',
      'add',
      'update',
      'select',
      'delete',
      'clear',
    ]);
    expect(buildRows({ count: 3, startId: 1, seed: 1 })).toEqual([
      { id: 1, label: 'pretty red table' },
      { id: 2, label: 'large yellow burger' },
      { id: 3, label: 'big blue sandwich' },
    ]);

    let state = createInitialState({ seed: 1 });
    state = reduceState(state, { type: 'run', count: 3 });
    state = reduceState(state, { type: 'update' });
    state = reduceState(state, { type: 'select', id: 2 });
    state = reduceState(state, { type: 'delete', id: 1 });

    expect(state.data.map((row) => row.id)).toEqual([2, 3]);
    expect(state.data[0]!.label).toBe('large yellow burger');
    expect(state.selected).toBe(2);
  });

  it('validates operation results from host snapshots', () => {
    const root = createHostRoot();
    const host = createHostOperations(root);
    const tbody = host.createElement('tbody');
    const first = host.createElement('tr');
    const second = host.createElement('tr');

    host.patchProp(first, 'data-id', undefined, '1');
    host.patchProp(second, 'data-id', undefined, '2');
    host.patchProp(second, 'class', undefined, 'danger');
    host.insert(tbody, root, null);
    host.insert(first, tbody, null);
    host.insert(second, tbody, null);

    const snapshot = snapshotHostTree(root);

    expect(findElementsByType(snapshot, 'tr')).toHaveLength(2);
    expect(checkOperation('run', snapshot, { expectedRows: 2 })).toEqual([
      { name: 'row-count', ok: true, expected: 2, actual: 2 },
    ]);
    expect(checkOperation('select', snapshot, { selectedId: 2 })).toEqual([
      { name: 'selected-row', ok: true, expected: 2, actual: 2 },
    ]);
  });
});

function createReportWithVuactMedians(medians: Record<string, number>) {
  const operations = Object.keys(medians) as any[];
  const reactOperations: any = {};
  const vuactOperations: any = {};
  for (const operation of operations) {
    reactOperations[operation] = {
      operation,
      duration: aggregateDurations([100]),
      hostCounters: {},
      checks: [{ name: 'rows', ok: true }],
      errors: [],
    };
    vuactOperations[operation] = {
      operation,
      duration: aggregateDurations([medians[operation]!]),
      hostCounters: {},
      checks: [{ name: 'rows', ok: true }],
      errors: [],
    };
  }
  return {
    kind: 'node-framework-benchmark' as const,
    environment: {},
    config: {
      operations,
      iterations: 1,
      warmup: 0,
      seed: 1,
      profile: false,
    },
    runtimes: {
      react: { runtime: 'react' as const, operations: reactOperations },
      vuact: { runtime: 'vuact' as const, operations: vuactOperations },
    },
    comparison: compareRuntimeStats({
      react: Object.fromEntries(
        operations.map((operation) => [
          operation,
          reactOperations[operation].duration,
        ])
      ),
      vuact: Object.fromEntries(
        operations.map((operation) => [
          operation,
          vuactOperations[operation].duration,
        ])
      ),
    }),
    errors: [],
  };
}

function createFakeRuntime(
  runtime: 'react' | 'vuact' | 'vue-jsx',
  log: string[]
) {
  return {
    runtime,
    controller: {},
    async renderInitial() {
      log.push(`render:${runtime}`);
    },
    async dispatch(action: { type: string }) {
      log.push(`dispatch:${runtime}:${action.type}`);
    },
    getState() {
      return {
        data: [],
        selected: null,
        nextId: 1,
        seed: 1,
      };
    },
    snapshot() {
      log.push(`snapshot:${runtime}`);
      return {
        kind: 'root' as const,
        children: [],
      };
    },
    resetCounters() {
      log.push(`reset-counters:${runtime}`);
    },
    snapshotCounters() {
      return {
        createElement: 0,
        createText: 0,
        createComment: 0,
        insert: 0,
        move: 0,
        remove: 0,
        patchProp: 0,
        setText: 0,
        setElementText: 0,
      };
    },
    resetMarks() {},
    readMarks() {
      return {};
    },
    dispose() {
      log.push(`dispose:${runtime}`);
    },
  };
}

describe('node framework benchmark runtime adapters', () => {
  for (const [runtimeName, createRuntime] of [
    ['react', createReactRuntime],
    ['vuact', createVuactRuntime],
    ['vue-jsx', createVueJsxRuntime],
  ] as const) {
    it(`${runtimeName} renders and updates without document/jsdom/react-dom`, async () => {
      const previousDocument = globalThis.document;
      Reflect.deleteProperty(globalThis, 'document');

      const runtime = await createRuntime({ seed: 1, profile: true });
      try {
        await runtime.renderInitial();
        await runtime.dispatch({ type: 'run', count: 3 });
        await runtime.dispatch({ type: 'select', id: 2 });

        const snapshot = runtime.snapshot();
        const rows = findElementsByType(snapshot, 'tr');
        const selected = rows.find((row) => row.props['data-id'] === '2');

        expect(rows).toHaveLength(3);
        expect(selected?.props.class ?? selected?.props.className).toContain(
          'danger'
        );
        expect(runtime.getState().selected).toBe(2);
        expect(runtime.snapshotCounters().createElement).toBeGreaterThan(0);
        expect(runtime.readMarks()).toBeDefined();
      } finally {
        runtime.dispose();
        if (previousDocument) {
          globalThis.document = previousDocument;
        }
      }
    });
  }
});
