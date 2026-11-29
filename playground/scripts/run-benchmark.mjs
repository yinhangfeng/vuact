#!/usr/bin/env node

import { chromium } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import {
  compareBrowserRuntimes,
  createBrowserRuntimeInputs,
  renderBrowserConsoleSummary,
  renderBrowserMarkdown,
} from './benchmark-report.mjs';

const DEFAULT_FRAMEWORK = 'keyed/react-hooks-use-transition';
const DEFAULT_OPS = 'run,select,clear';
const DEFAULT_PERFORMANCE_TRACE_CATEGORIES = [
  'devtools.timeline',
  'v8.execute',
  'blink.user_timing',
  'disabled-by-default-devtools.timeline',
].join(',');

const args = parseArgs(process.argv.slice(2));

if (!args.react || !args.vuact) {
  console.error(
    '用法: pnpm --filter playground bench:compare -- --react <url> --vuact <url> [--vue-jsx <url>] [--framework keyed/react-hooks-use-transition] [--ops run,select,clear] [--iterations 20] [--warmup 1] [--json out.json] [--markdown out.md] [--playwright-trace trace-dir] [--cpu-profile profile-dir] [--performance-trace trace-dir] [--profile]'
  );
  process.exit(1);
}

const browser = await chromium.launch();

try {
  const framework = String(args.framework ?? DEFAULT_FRAMEWORK);
  const ops = String(args.ops ?? DEFAULT_OPS);
  const iterations = String(args.iterations ?? '20');
  const warmup = String(args.warmup ?? '0');
  const playwrightTraceDir = args.playwrightTrace
    ? resolve(String(args.playwrightTrace))
    : args.trace
      ? resolve(String(args.trace))
      : null;
  const cpuProfileDir = args.cpuProfile
    ? resolve(String(args.cpuProfile))
    : null;
  const performanceTraceDir = args.performanceTrace
    ? resolve(String(args.performanceTrace))
    : null;
  const profile = Boolean(args.profile);

  const runtimeInputs = createBrowserRuntimeInputs({
    browser,
    reactUrl: String(args.react),
    vuactUrl: String(args.vuact),
    vueJsxUrl: args.vueJsx ? String(args.vueJsx) : undefined,
    framework,
    ops,
    iterations,
    warmup,
    playwrightTraceDir,
    cpuProfileDir,
    performanceTraceDir,
    profile,
  });
  const runtimes = performanceTraceDir
    ? [await runRuntime(runtimeInputs[0]), await runRuntime(runtimeInputs[1])]
    : await Promise.all(runtimeInputs.map((input) => runRuntime(input)));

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
      trace: Boolean(playwrightTraceDir),
      playwrightTrace: Boolean(playwrightTraceDir),
      cpuProfile: Boolean(cpuProfileDir),
      performanceTrace: Boolean(performanceTraceDir),
      profile,
    },
    runtimes,
    comparison: compareBrowserRuntimes(runtimes),
  };

  if (args.json) {
    await writeOutput(String(args.json), JSON.stringify(report, null, 2));
  }

  if (args.markdown) {
    await writeOutput(String(args.markdown), renderBrowserMarkdown(report));
  }

  console.log(renderBrowserConsoleSummary(report));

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
  const playwrightTracePath = input.playwrightTraceDir
    ? resolve(input.playwrightTraceDir, `${input.runtime}-playwright-trace.zip`)
    : null;
  const client = await context.newCDPSession(page);
  const profiler = createProfilerController({
    client,
    runtime: input.runtime,
    cpuProfileDir: input.cpuProfileDir,
    performanceTraceDir: input.performanceTraceDir,
  });

  await page.exposeBinding(
    '__VUACT_BENCH_PROFILE_EVENT__',
    async (_source, event) => {
      await profiler.handleEvent(event);
    }
  );

  if (playwrightTracePath) {
    await mkdir(dirname(playwrightTracePath), { recursive: true });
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
      tracePath: playwrightTracePath,
      playwrightTracePath,
      profiles: profiler.artifacts,
      result: {
        ...result,
        playwrightTracePath,
        profiles: profiler.artifacts,
      },
      heap: await captureHeap(client),
      errors: result?.errors ?? [],
    };
  } catch (error) {
    return {
      runtime: input.runtime,
      status: 'failed',
      url,
      tracePath: playwrightTracePath,
      playwrightTracePath,
      profiles: profiler.artifacts,
      result: null,
      heap: {
        status: 'unavailable',
        reason: 'runtime 执行失败，未采集 heap',
      },
      errors: [serializeError(error)],
    };
  } finally {
    await profiler.stopActive();

    if (playwrightTracePath) {
      await context.tracing.stop({
        path: playwrightTracePath,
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
  url.searchParams.set(
    'trace',
    input.playwrightTraceDir || input.cpuProfileDir || input.performanceTraceDir
      ? 'true'
      : 'false'
  );
  url.searchParams.set('profile', input.profile ? 'true' : 'false');

  return url.href;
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

function createProfilerController(input) {
  const artifacts = [];
  let activeEvent = null;
  let tracingEvents = [];

  return {
    artifacts,
    async handleEvent(event) {
      if (!event || !event.operation || !event.iteration) {
        return;
      }

      if (event.phase === 'start') {
        await this.stopActive();
        activeEvent = {
          ...normalizeProfileEvent(input.runtime, event),
          cpuStarted: false,
          tracingStarted: false,
        };

        if (input.performanceTraceDir) {
          tracingEvents = [];
          input.client.on('Tracing.dataCollected', collectTracingData);
          await input.client.send('Tracing.start', {
            categories: DEFAULT_PERFORMANCE_TRACE_CATEGORIES,
            options: 'sampling-frequency=10000',
          });
          activeEvent.tracingStarted = true;
        }

        if (input.cpuProfileDir) {
          await input.client.send('Profiler.enable');
          await input.client.send('Profiler.start');
          activeEvent.cpuStarted = true;
        }
      } else if (event.phase === 'end') {
        await this.stopActive();
      }
    },
    async stopActive() {
      if (!activeEvent) {
        return;
      }

      const event = activeEvent;
      activeEvent = null;

      if (input.cpuProfileDir && event.cpuStarted) {
        const { profile } = await input.client.send('Profiler.stop');
        const path = resolve(
          input.cpuProfileDir,
          `${event.runtime}-${event.operation}-${event.iteration}.cpuprofile`
        );
        await writeOutput(path, JSON.stringify(profile, null, 2));
        artifacts.push({
          type: 'cpu-profile',
          runtime: event.runtime,
          operation: event.operation,
          iteration: event.iteration,
          path,
        });
      }

      if (input.performanceTraceDir && event.tracingStarted) {
        const tracePath = resolve(
          input.performanceTraceDir,
          `${event.runtime}-${event.operation}-${event.iteration}.trace.json`
        );
        const traceEvents = await stopTracing(input.client, tracingEvents);
        await writeOutput(
          tracePath,
          JSON.stringify(
            {
              traceEvents,
              metadata: event,
            },
            null,
            2
          )
        );
        artifacts.push({
          type: 'performance-trace',
          runtime: event.runtime,
          operation: event.operation,
          iteration: event.iteration,
          path: tracePath,
        });
      }

      tracingEvents = [];
    },
  };

  function collectTracingData(event) {
    tracingEvents.push(...(event.value ?? []));
  }

  async function stopTracing(client, events) {
    return await new Promise((resolveTrace, rejectTrace) => {
      const cleanup = () => {
        client.off('Tracing.dataCollected', collectTracingData);
        client.off('Tracing.tracingComplete', handleComplete);
      };
      const handleComplete = () => {
        cleanup();
        resolveTrace(events);
      };

      client.on('Tracing.tracingComplete', handleComplete);
      client.send('Tracing.end').catch((error) => {
        cleanup();
        rejectTrace(error);
      });
    });
  }
}

function normalizeProfileEvent(runtime, event) {
  return {
    runtime,
    operation: sanitizeFilePart(event.operation),
    iteration: Number(event.iteration),
  };
}

function sanitizeFilePart(value) {
  return String(value).replace(/[^a-zA-Z0-9._-]+/g, '-');
}

async function captureHeap(client) {
  try {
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

    const key = toCamelCase(arg.slice(2));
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

function toCamelCase(value) {
  return value.replace(/-([a-z])/g, (_, char) => char.toUpperCase());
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
