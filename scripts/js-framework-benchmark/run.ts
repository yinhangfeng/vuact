import { createServer } from 'node:net';
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { REACT_FRAMEWORK, VUACT_FRAMEWORK } from './constants';
import { runCommand } from './process';
import type {
  FrameworkName,
  JfbMode,
  OfficialFrameworkResult,
  OfficialResultFile,
  OfficialRunResult,
  PreparedBenchmark,
} from './types';

const SIZE_BENCHMARKS = [
  '41_size-uncompressed',
  '42_size-compressed',
  '43_first-paint',
];
const FULL_BENCHMARKS = [
  '01_run1k',
  '02_replace1k',
  '03_update10th1k_x16',
  '04_select1k',
  '05_swap1k',
  '06_remove-one-1k',
  '07_create10k',
  '08_create1k-after1k_x2',
  '09_clear1k_x8',
  '21_ready-memory',
  '22_run-memory',
  '25_run-clear-memory',
  ...SIZE_BENCHMARKS,
];

export interface RunBenchmarkInput {
  prepared: PreparedBenchmark;
  mode: JfbMode;
  chromePath: string;
  count?: number;
  rawOutputDir: string;
  env?: NodeJS.ProcessEnv;
  onOutput?: (chunk: string) => void;
}

export interface CollectInput {
  resultsDir: string;
  frameworkPrefix: string;
  mode: JfbMode;
}

export function buildBenchmarkArgs(
  mode: JfbMode,
  framework: string,
  chromePath: string,
  count?: number
) {
  const args = [
    'dist/benchmarkRunner.js',
    '--framework',
    framework,
    '--headless',
    '--runner',
    'puppeteer',
    '--chromeBinary',
    chromePath,
  ];
  if (mode === 'size') {
    args.push('--benchmark', '40_', '--count', '1');
  } else if (count != null) {
    args.push('--count', String(count));
  }
  return args;
}

export function validateBenchmarkLog(log: string) {
  if (log.includes('The following benchmarks failed')) {
    throw new Error('Official benchmark reported failures');
  }
  if (!log.includes('successful run')) {
    throw new Error('Official benchmark log is missing successful run marker');
  }
}

export async function findFreePort(host = '127.0.0.1') {
  const server = createServer();
  return new Promise<number>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, host, () => {
      const address = server.address();
      if (!address || typeof address === 'string') {
        server.close();
        reject(new Error('Could not allocate a local benchmark port'));
        return;
      }
      server.close((error) => (error ? reject(error) : resolve(address.port)));
    });
  });
}

export async function collectOfficialResults(
  input: CollectInput
): Promise<OfficialResultFile[]> {
  const expected = input.mode === 'size' ? SIZE_BENCHMARKS : FULL_BENCHMARKS;
  const files = await readdir(input.resultsDir);
  const collected: OfficialResultFile[] = [];
  for (const benchmark of expected) {
    const suffix = `_${benchmark}.json`;
    const file = files.find(
      (candidate) =>
        candidate.startsWith(input.frameworkPrefix) &&
        candidate.endsWith(suffix)
    );
    if (!file) {
      throw new Error(
        `missing official result ${benchmark} for ${input.frameworkPrefix}`
      );
    }
    const sourcePath = join(input.resultsDir, file);
    const value = JSON.parse(await readFile(sourcePath, 'utf8'));
    collected.push({ ...value, sourcePath });
  }
  return collected;
}

export async function runOfficialBenchmarks(
  input: RunBenchmarkInput
): Promise<OfficialRunResult> {
  const port = await findFreePort();
  const resultsDir = join(input.prepared.webdriverDir, 'results');
  const tracesDir = join(input.prepared.webdriverDir, 'traces');
  await rm(resultsDir, { recursive: true, force: true });
  await rm(tracesDir, { recursive: true, force: true });
  await mkdir(resultsDir, { recursive: true });
  await mkdir(tracesDir, { recursive: true });
  await mkdir(input.rawOutputDir, { recursive: true });

  const controller = new AbortController();
  let serverLog = '';
  const appendServerLog = (chunk: string) => {
    serverLog += chunk;
    input.onOutput?.(chunk);
  };
  const env = { ...process.env, ...input.env, PORT: String(port) };
  const serverPromise = runCommand('npm', ['start'], {
    cwd: input.prepared.serverDir,
    env,
    signal: controller.signal,
    onStdout: appendServerLog,
    onStderr: appendServerLog,
  });

  try {
    await waitForServer(port, serverPromise);
    const vuact = await runFramework(
      input,
      'vuact',
      VUACT_FRAMEWORK,
      resultsDir,
      env
    );
    const react = await runFramework(
      input,
      'react',
      REACT_FRAMEWORK,
      resultsDir,
      env
    );
    const serverLogPath = join(input.rawOutputDir, 'server.log');
    await writeFile(serverLogPath, serverLog);
    return { port, serverLogPath, frameworks: { vuact, react } };
  } finally {
    controller.abort();
    await serverPromise.catch(() => undefined);
  }
}

async function runFramework(
  input: RunBenchmarkInput,
  framework: FrameworkName,
  frameworkPath: string,
  resultsDir: string,
  env: NodeJS.ProcessEnv
): Promise<OfficialFrameworkResult> {
  let log = '';
  const append = (chunk: string) => {
    log += chunk;
    input.onOutput?.(chunk);
  };
  await runCommand(
    'node',
    buildBenchmarkArgs(
      input.mode,
      frameworkPath,
      input.chromePath,
      input.count
    ),
    {
      cwd: input.prepared.webdriverDir,
      env,
      onStdout: append,
      onStderr: append,
    }
  );
  validateBenchmarkLog(log);
  const frameworkPrefix = await findFrameworkPrefix(
    resultsDir,
    basename(frameworkPath)
  );
  const results = await collectOfficialResults({
    resultsDir,
    frameworkPrefix,
    mode: input.mode,
  });
  const logPath = join(input.rawOutputDir, `${framework}.log`);
  await writeFile(logPath, log);
  return { framework, frameworkPrefix, results, log, logPath };
}

async function findFrameworkPrefix(resultsDir: string, name: string) {
  const files = await readdir(resultsDir);
  const marker = `_${SIZE_BENCHMARKS[0]}.json`;
  const file = files.find(
    (candidate) =>
      candidate.startsWith(`${name}-v`) && candidate.endsWith(marker)
  );
  if (!file) {
    throw new Error(`missing official result prefix for ${name}`);
  }
  return file.slice(0, -marker.length);
}

async function waitForServer(port: number, serverPromise: Promise<unknown>) {
  const url = `http://127.0.0.1:${port}/ls`;
  for (let attempt = 0; attempt < 60; attempt += 1) {
    const state = await Promise.race([
      serverPromise.then(
        () => 'exited',
        () => 'exited'
      ),
      delay(100).then(() => 'running'),
    ]);
    if (state === 'exited') {
      await serverPromise;
      throw new Error('Official benchmark server exited before becoming ready');
    }
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      // Retry until the bounded readiness deadline.
    }
  }
  throw new Error(`Official benchmark server did not become ready at ${url}`);
}

function delay(milliseconds: number) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}
