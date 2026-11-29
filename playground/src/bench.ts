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

    const result = await runBenchmark({
      framework: frameworkName,
      runtime,
      config: parseBenchConfig(url.searchParams),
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
