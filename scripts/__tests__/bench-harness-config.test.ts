import { describe, expect, it } from 'vitest';
import {
  isSupportedFramework,
  normalizeFrameworkName,
} from '../../playground/src/bench-harness/frameworks';
import { parseBenchConfig } from '../../playground/src/bench-harness/runner';
import {
  compareBrowserRuntimes,
  createBrowserRuntimeInputs,
  renderBrowserMarkdown,
} from '../../playground/scripts/benchmark-report.mjs';

describe('bench harness config', () => {
  it('defaults to 20 measured iterations for stable baseline comparisons', () => {
    expect(parseBenchConfig(new URLSearchParams()).iterations).toBe(20);
  });

  it('supports the official Vue JSX browser fixture framework name', () => {
    expect(isSupportedFramework('keyed/vue-jsx')).toBe(true);
    expect(normalizeFrameworkName('KEYED/VUE-JSX')).toBe('keyed/vue-jsx');
  });

  it('adds vue-jsx as an optional third browser runtime without changing two-runtime defaults', () => {
    const base = {
      browser: {} as never,
      framework: 'keyed/react-hooks',
      ops: 'run,select,clear',
      iterations: '3',
      warmup: '1',
      playwrightTraceDir: null,
      cpuProfileDir: null,
      performanceTraceDir: null,
      profile: false,
    };

    expect(
      createBrowserRuntimeInputs({
        ...base,
        reactUrl: 'http://react',
        vuactUrl: 'http://vuact',
      }).map((input) => input.runtime)
    ).toEqual(['react', 'vuact']);
    expect(
      createBrowserRuntimeInputs({
        ...base,
        reactUrl: 'http://react',
        vuactUrl: 'http://vuact',
        vueJsxUrl: 'http://vue-jsx',
      }).map((input) => [input.runtime, input.baseUrl, input.framework])
    ).toEqual([
      ['react', 'http://react', 'keyed/react-hooks'],
      ['vuact', 'http://vuact', 'keyed/react-hooks'],
      ['vue-jsx', 'http://vue-jsx', 'keyed/vue-jsx'],
    ]);
  });

  it('reports vuact versus vue-jsx ratios when the browser report has a vue-jsx runtime', () => {
    const operation = (name: string, median: number) => ({
      name,
      status: 'passed',
      duration: {
        samples: [median],
        mean: median,
        median,
        min: median,
        max: median,
        p95: median,
      },
      checks: [{ ok: true, details: {} }],
      heap: [],
      errors: [],
    });
    const runtimes = [
      {
        runtime: 'react',
        status: 'passed',
        result: { operations: [operation('run', 10)] },
      },
      {
        runtime: 'vuact',
        status: 'passed',
        result: { operations: [operation('run', 30)] },
      },
      {
        runtime: 'vue-jsx',
        status: 'passed',
        result: { operations: [operation('run', 20)] },
      },
    ];

    expect(compareBrowserRuntimes(runtimes)).toEqual([
      expect.objectContaining({
        operation: 'run',
        ratio: expect.objectContaining({ median: 3 }),
        vueJsxRatio: expect.objectContaining({ median: 1.5 }),
      }),
    ]);

    const markdown = renderBrowserMarkdown({
      config: {
        framework: 'keyed/react-hooks',
        ops: ['run'],
        iterations: 1,
        warmup: 0,
        profile: false,
        playwrightTrace: false,
        cpuProfile: false,
        performanceTrace: false,
      },
      environment: {
        node: 'v-test',
        browser: 'chrome-test',
        gitCommit: 'abc123',
      },
      runtimes,
      comparison: compareBrowserRuntimes(runtimes),
    });

    expect(markdown).toContain(
      '| run | 10.00 | 30.00 | 3.00 | 20.00 | 1.50 | passed |'
    );
    expect(markdown).toContain(
      '`vue-jsx` 复用 JS Framework Benchmark 官方 `keyed/vue-jsx` 实现，仅替换挂载点接入本仓 harness，作为 Vue 基线对照。'
    );
  });
});
