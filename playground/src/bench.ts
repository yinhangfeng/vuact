/**
 * 使用 js-framework-benchmark 进行测试
 * git clone https://github.com/krausest/js-framework-benchmark.git
 */

import './js-framework-benchmark/css/bootstrap/dist/css/bootstrap.min.css';
import './js-framework-benchmark/css/main.css';
import React from 'react';
import {
  loadFramework,
  normalizeFrameworkName,
} from './bench-harness/frameworks';
import {
  createFailedBenchResult,
  publishBenchResult,
} from './bench-harness/reporter';
import { parseBenchConfig, runBenchmark } from './bench-harness/runner';

// 代替 auto import react
window.React = React as any;

const url = new URL(location.href);
const runtime = url.searchParams.get('runtime') ?? 'unknown';
const mode = url.searchParams.get('mode') ?? 'manual';

void startBench();

async function startBench() {
  const framework = url.searchParams.get('framework');

  try {
    const frameworkName = normalizeFrameworkName(framework);

    await loadFramework(frameworkName);

    if (mode !== 'auto') {
      return;
    }

    const config = parseBenchConfig(url.searchParams);
    if (__DEV__ && runtime === 'vuact' && config.profile) {
      installVuactBenchmarkProfiling();
    }

    const result = await runBenchmark({
      framework: frameworkName,
      runtime,
      config,
    });

    publishBenchResult(result);
  } catch (error) {
    const failure =
      error instanceof Error
        ? createFailedBenchResult({
            framework: framework ?? 'unknown',
            runtime,
            message: error.message,
            stack: error.stack,
          })
        : createFailedBenchResult({
            framework: framework ?? 'unknown',
            runtime,
            message: String(error),
          });

    publishBenchResult(failure);
  }
}

function installVuactBenchmarkProfiling() {
  const marks = createEmptyMarks();
  window.__VUACT_BENCH_MARKS__ = marks;
  (globalThis as any).__VUACT_BENCH_RECORD__ = (name: string, amount = 1) => {
    marks[name] = ((marks[name] as number | undefined) ?? 0) + amount;
  };
}

function createEmptyMarks(): Record<string, unknown> {
  const marks: Record<string, unknown> = {};
  for (const name of defaultProfilingCounters) {
    marks[name] = 0;
  }
  return marks;
}

const defaultProfilingCounters = [
  'elementToVNode.total',
  'elementToVNode.native',
  'elementToVNode.reactComponent',
  'elementToVNode.array',
  'elementToVNode.iterator',
  'memo.compare.calls',
  'memo.compare.skipped',
  'memo.compare.refChanged',
  'memo.compare.propsChanged',
  'reactToVue.beforeUpdate',
  'reactToVue.renderSkipped',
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
