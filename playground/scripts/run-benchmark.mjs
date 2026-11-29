#!/usr/bin/env node

import { chromium } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const DEFAULT_FRAMEWORK = 'keyed/react-hooks-use-transition';
const DEFAULT_OPS = 'run,select,clear';

const args = parseArgs(process.argv.slice(2));

if (!args.react || !args.vuact) {
  console.error(
    '用法: pnpm --filter playground bench:compare -- --react <url> --vuact <url> [--framework keyed/react-hooks-use-transition] [--ops run,select,clear] [--iterations 3] [--warmup 1] [--json out.json] [--markdown out.md] [--trace trace-dir]'
  );
  process.exit(1);
}

const browser = await chromium.launch();

try {
  const framework = String(args.framework ?? DEFAULT_FRAMEWORK);
  const ops = String(args.ops ?? DEFAULT_OPS);
  const iterations = String(args.iterations ?? '1');
  const warmup = String(args.warmup ?? '0');
  const traceDir = args.trace ? resolve(String(args.trace)) : null;

  const runtimes = await Promise.all([
    runRuntime({
      browser,
      runtime: 'react',
      baseUrl: String(args.react),
      framework,
      ops,
      iterations,
      warmup,
      traceDir,
    }),
    runRuntime({
      browser,
      runtime: 'vuact',
      baseUrl: String(args.vuact),
      framework,
      ops,
      iterations,
      warmup,
      traceDir,
    }),
  ]);

  const report = {
    status: runtimes.every((runtime) => runtime.status === 'passed')
      ? 'passed'
      : 'failed',
    createdAt: new Date().toISOString(),
    environment: await collectEnvironment(browser),
    config: {
      framework,
      ops: ops.split(',').filter(Boolean),
      iterations: Number(iterations),
      warmup: Number(warmup),
      trace: Boolean(traceDir),
    },
    runtimes,
    comparison: compareRuntimes(runtimes),
  };

  if (args.json) {
    await writeOutput(String(args.json), JSON.stringify(report, null, 2));
  }

  if (args.markdown) {
    await writeOutput(String(args.markdown), renderMarkdown(report));
  }

  console.log(renderConsoleSummary(report));

  if (report.status === 'failed') {
    process.exitCode = 1;
  }
} finally {
  await browser.close();
}

async function runRuntime(input) {
  const context = await input.browser.newContext();
  const page = await context.newPage();
  const url = buildBenchUrl(input);
  const tracePath = input.traceDir
    ? resolve(input.traceDir, `${input.runtime}-trace.zip`)
    : null;

  if (tracePath) {
    await mkdir(dirname(tracePath), { recursive: true });
    await context.tracing.start({
      screenshots: true,
      snapshots: true,
    });
  }

  try {
    await page.goto(url, {
      waitUntil: 'domcontentloaded',
      timeout: 60_000,
    });

    await page.waitForFunction(
      () => window.__VUACT_BENCH_RESULT__ !== undefined,
      null,
      {
        timeout: 120_000,
      }
    );

    const result = await page.evaluate(() => window.__VUACT_BENCH_RESULT__);

    return {
      runtime: input.runtime,
      status: result?.status ?? 'failed',
      url,
      tracePath,
      result: tracePath ? { ...result, tracePath } : result,
      heap: await captureHeap(page),
      errors: result?.errors ?? [],
    };
  } catch (error) {
    return {
      runtime: input.runtime,
      status: 'failed',
      url,
      tracePath,
      result: null,
      heap: {
        status: 'unavailable',
        reason: 'runtime 执行失败，未采集 heap',
      },
      errors: [serializeError(error)],
    };
  } finally {
    if (tracePath) {
      await context.tracing.stop({
        path: tracePath,
      });
    }

    await context.close();
  }
}

function buildBenchUrl(input) {
  const url = new URL(input.baseUrl);

  url.searchParams.set('framework', input.framework);
  url.searchParams.set('runtime', input.runtime);
  url.searchParams.set('mode', 'auto');
  url.searchParams.set('ops', input.ops);
  url.searchParams.set('iterations', input.iterations);
  url.searchParams.set('warmup', input.warmup);
  url.searchParams.set('trace', input.traceDir ? 'true' : 'false');

  return url.href;
}

function compareRuntimes(runtimes) {
  const react = runtimes.find((runtime) => runtime.runtime === 'react')?.result;
  const vuact = runtimes.find((runtime) => runtime.runtime === 'vuact')?.result;

  if (!react || !vuact) {
    return [];
  }

  return react.operations.map((reactOperation) => {
    const vuactOperation = vuact.operations.find(
      (operation) => operation.name === reactOperation.name
    );

    if (!vuactOperation) {
      return {
        operation: reactOperation.name,
        status: 'missing',
      };
    }

    return {
      operation: reactOperation.name,
      status:
        reactOperation.status === 'passed' && vuactOperation.status === 'passed'
          ? 'passed'
          : 'failed',
      react: reactOperation.duration,
      vuact: vuactOperation.duration,
      ratio: {
        mean: safeRatio(
          vuactOperation.duration.mean,
          reactOperation.duration.mean
        ),
        median: safeRatio(
          vuactOperation.duration.median,
          reactOperation.duration.median
        ),
      },
    };
  });
}

async function collectEnvironment(browser) {
  return {
    node: process.version,
    browser: browser.version(),
    platform: process.platform,
    arch: process.arch,
    gitCommit: getGitCommit(),
  };
}

async function captureHeap(page) {
  try {
    const client = await page.context().newCDPSession(page);
    const metrics = await client.send('Performance.getMetrics');
    const heap = metrics.metrics.find(
      (metric) => metric.name === 'JSHeapUsedSize'
    );

    return heap
      ? {
          status: 'available',
          usedJSHeapSize: heap.value,
        }
      : {
          status: 'unavailable',
          reason: 'CDP 未返回 JSHeapUsedSize',
        };
  } catch (error) {
    return {
      status: 'unavailable',
      reason: serializeError(error).message,
    };
  }
}

function renderMarkdown(report) {
  const lines = [
    '# Vuact Benchmark 对比报告',
    '',
    `- Framework: \`${report.config.framework}\``,
    `- Operations: \`${report.config.ops.join(',')}\``,
    `- Iterations: \`${report.config.iterations}\``,
    `- Warmup: \`${report.config.warmup}\``,
    `- Node: \`${report.environment.node}\``,
    `- Browser: \`${report.environment.browser}\``,
    `- Git: \`${report.environment.gitCommit ?? 'unknown'}\``,
    '',
    '| Operation | React median | Vuact median | Ratio | Status |',
    '| --- | ---: | ---: | ---: | --- |',
  ];

  for (const item of report.comparison) {
    lines.push(
      `| ${item.operation} | ${formatNumber(item.react?.median)} | ${formatNumber(
        item.vuact?.median
      )} | ${formatNumber(item.ratio?.median)} | ${item.status} |`
    );
  }

  lines.push('');
  lines.push('## Runtime 状态');
  lines.push('');

  for (const runtime of report.runtimes) {
    lines.push(
      `- \`${runtime.runtime}\`: ${runtime.status} (${runtime.url})${
        runtime.tracePath ? `，trace: \`${runtime.tracePath}\`` : ''
      }`
    );
  }

  return `${lines.join('\n')}\n`;
}

function renderConsoleSummary(report) {
  return [
    `[vuact-bench] status=${report.status}`,
    ...report.comparison.map(
      (item) =>
        `[vuact-bench] ${item.operation}: ratio(median)=${formatNumber(
          item.ratio?.median
        )} react=${formatNumber(item.react?.median)}ms vuact=${formatNumber(
          item.vuact?.median
        )}ms`
    ),
  ].join('\n');
}

async function writeOutput(filePath, content) {
  const target = resolve(filePath);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, content);
}

function parseArgs(argv) {
  const result = {};

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];

    if (!arg.startsWith('--')) {
      continue;
    }

    const key = arg.slice(2);
    const next = argv[i + 1];

    if (!next || next.startsWith('--')) {
      result[key] = true;
      continue;
    }

    result[key] = next;
    i++;
  }

  return result;
}

function getGitCommit() {
  try {
    return execFileSync('git', ['rev-parse', '--short', 'HEAD'], {
      cwd: fileURLToPath(new URL('../..', import.meta.url)),
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return null;
  }
}

function safeRatio(value, baseline) {
  if (!Number.isFinite(value) || !Number.isFinite(baseline) || baseline === 0) {
    return null;
  }

  return value / baseline;
}

function formatNumber(value) {
  return typeof value === 'number' && Number.isFinite(value)
    ? value.toFixed(2)
    : 'n/a';
}

function serializeError(error) {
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
