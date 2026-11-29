#!/usr/bin/env node
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import process from 'node:process';
import {
  CACHE_ROOT,
  OUTPUT_ROOT,
  UPSTREAM_COMMIT,
  UPSTREAM_URL,
} from './constants';
import {
  HelpRequestedError,
  findChrome,
  parseJfbArgs,
  renderJfbHelp,
} from './cli-options';
import { analyzeFrameworkBundle, compareFrameworkSizes } from './analyze';
import { prepareBenchmark } from './prepare';
import { publishReportAtomically } from './report';
import { runOfficialBenchmarks } from './run';
import { createRunCopy, ensureUpstreamCache } from './upstream';
import type {
  JfbOptions,
  JfbReport,
  OfficialRunResult,
  PreparedBenchmark,
} from './types';

interface RunCopy {
  path: string;
  dispose(): Promise<void>;
}

export interface JfbDependencies {
  workspaceRoot: string;
  ensureUpstreamCache(options: { refresh: boolean }): Promise<string>;
  createRunCopy(cachePath: string): Promise<RunCopy>;
  prepareBenchmark(input: {
    workspaceRoot: string;
    upstreamRoot: string;
    mode: JfbOptions['mode'];
    onOutput?: (chunk: string) => void;
  }): Promise<PreparedBenchmark>;
  runOfficialBenchmarks(input: {
    prepared: PreparedBenchmark;
    mode: JfbOptions['mode'];
    chromePath: string;
    count?: number;
    rawOutputDir: string;
    onOutput?: (chunk: string) => void;
  }): Promise<OfficialRunResult>;
  createReport(input: {
    workspaceRoot: string;
    prepared: PreparedBenchmark;
    official: OfficialRunResult;
    mode: JfbOptions['mode'];
    count?: number;
    chromePath: string;
  }): Promise<JfbReport>;
  publishReport(input: {
    outputDir: string;
    report: JfbReport;
    rawFiles: Array<{ source: string; name: string }>;
  }): Promise<void>;
  findChrome(explicit?: string): Promise<string>;
  output?: (message: string) => void;
}

export async function runJfb(
  options: JfbOptions,
  dependencies: JfbDependencies = defaultDependencies()
) {
  const output = dependencies.output ?? console.log;
  output('[fetch] validating pinned upstream');
  const cache = await dependencies.ensureUpstreamCache({
    refresh: options.refresh,
  });
  output('[fetch] creating disposable run copy');
  const runCopy = await dependencies.createRunCopy(cache);

  try {
    const chromePath = await dependencies.findChrome(options.chromePath);
    output('[prepare] building local packages and official fixtures');
    const prepared = await dependencies.prepareBenchmark({
      workspaceRoot: dependencies.workspaceRoot,
      upstreamRoot: runCopy.path,
      mode: options.mode,
      onOutput: (chunk) => process.stdout.write(chunk),
    });
    output(`[benchmark] running ${options.mode} suite`);
    const official = await dependencies.runOfficialBenchmarks({
      prepared,
      mode: options.mode,
      chromePath,
      count: options.count,
      rawOutputDir: join(CACHE_ROOT, 'logs'),
      onOutput: (chunk) => process.stdout.write(chunk),
    });
    output('[analyze] reading bundles and source maps');
    const report = await dependencies.createReport({
      workspaceRoot: dependencies.workspaceRoot,
      prepared,
      official,
      mode: options.mode,
      count: options.count,
      chromePath,
    });
    output('[report] publishing latest report');
    await dependencies.publishReport({
      outputDir: join(OUTPUT_ROOT, 'latest'),
      report,
      rawFiles: officialRawFiles(official),
    });
    return report;
  } finally {
    await runCopy.dispose();
  }
}

function defaultDependencies(): JfbDependencies {
  const workspaceRoot = resolve(
    dirname(fileURLToPath(import.meta.url)),
    '../..'
  );
  return {
    workspaceRoot,
    ensureUpstreamCache,
    createRunCopy,
    prepareBenchmark,
    runOfficialBenchmarks,
    createReport,
    publishReport: publishReportAtomically,
    findChrome,
  };
}

async function createReport(input: {
  workspaceRoot: string;
  prepared: PreparedBenchmark;
  official: OfficialRunResult;
  mode: JfbOptions['mode'];
  count?: number;
  chromePath: string;
}): Promise<JfbReport> {
  const vuact = await analyzeFrameworkBundle({
    framework: 'vuact',
    frameworkDir: input.prepared.vuactDir,
    entryHtml: join(input.prepared.vuactDir, 'dist/index.html'),
    official: input.official.frameworks.vuact,
  });
  const react = await analyzeFrameworkBundle({
    framework: 'react',
    frameworkDir: input.prepared.reactDir,
    entryHtml: join(input.prepared.reactDir, 'index.html'),
    official: input.official.frameworks.react,
  });
  return {
    kind: 'js-framework-benchmark',
    createdAt: new Date().toISOString(),
    environment: {
      node: process.version,
      platform: process.platform,
      arch: process.arch,
      chrome: await commandOutput(input.chromePath, ['--version']),
    },
    config: {
      mode: input.mode,
      count: input.count,
      upstreamUrl: UPSTREAM_URL,
      upstreamCommit: UPSTREAM_COMMIT,
      vuactCommit: await commandOutput(
        'git',
        ['rev-parse', 'HEAD'],
        input.workspaceRoot
      ),
      chromePath: input.chromePath,
      compatibilityPatches: input.prepared.patches.map(
        (patch) => `${patch.file}: ${patch.description}`
      ),
    },
    frameworks: { vuact, react },
    comparison: compareFrameworkSizes(vuact, react),
  };
}

export function officialRawFiles(official: OfficialRunResult) {
  return [
    { source: official.serverLogPath, name: 'server.log' },
    ...Object.values(official.frameworks).flatMap((framework) => [
      {
        source: framework.logPath,
        name: `${framework.framework}/runner.log`,
      },
      ...framework.results.map((result) => ({
        source: result.sourcePath,
        name: `${framework.framework}/${result.sourcePath.split('/').at(-1)}`,
      })),
    ]),
  ];
}

async function commandOutput(command: string, args: string[], cwd?: string) {
  const { runCommand } = await import('./process');
  return (await runCommand(command, args, { cwd })).stdout.trim();
}

async function main() {
  try {
    const report = await runJfb(parseJfbArgs(process.argv.slice(2)));
    process.stdout.write(
      `Report: ${join(OUTPUT_ROOT, 'latest/latest.md')}\nBrotli ratio: ${report.comparison.brotliRatio?.toFixed(2) ?? 'n/a'}x\n`
    );
  } catch (error) {
    if (error instanceof HelpRequestedError) {
      process.stdout.write(`${renderJfbHelp()}\n`);
      return;
    }
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  await main();
}
