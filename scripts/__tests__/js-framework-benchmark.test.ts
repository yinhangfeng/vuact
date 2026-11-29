import {
  chmod,
  mkdtemp,
  mkdir,
  readFile,
  rm,
  writeFile,
} from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  UPSTREAM_COMMIT,
  UPSTREAM_URL,
} from '../js-framework-benchmark/constants';
import {
  HelpRequestedError,
  findChrome,
  parseJfbArgs,
  renderJfbHelp,
} from '../js-framework-benchmark/cli-options';
import { runCommand } from '../js-framework-benchmark/process';
import {
  createVuactManifest,
  patchOfficialRunner,
} from '../js-framework-benchmark/prepare';
import {
  buildBenchmarkArgs,
  collectOfficialResults,
  findFreePort,
  validateBenchmarkLog,
} from '../js-framework-benchmark/run';
import {
  analyzeBundleText,
  classifyModule,
  compareFrameworkSizes,
  measureContent,
} from '../js-framework-benchmark/analyze';
import {
  publishReportAtomically,
  renderJfbMarkdown,
  renderTreemapHtml,
} from '../js-framework-benchmark/report';
import type {
  FrameworkSizeReport,
  JfbReport,
} from '../js-framework-benchmark/types';
import { officialRawFiles, runJfb } from '../js-framework-benchmark/cli';
import {
  createRunCopy,
  validateUpstreamCache,
} from '../js-framework-benchmark/upstream';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

describe('js-framework-benchmark CLI contract', () => {
  it('keeps generated upstream sources outside tooling typecheck', async () => {
    const config = JSON.parse(await readFile('tsconfig.tooling.json', 'utf8'));
    expect(config.exclude).toContain('scripts/temp/**/*');
  });

  it('pins the reviewed upstream revision', () => {
    expect(UPSTREAM_URL).toBe(
      'https://github.com/krausest/js-framework-benchmark.git'
    );
    expect(UPSTREAM_COMMIT).toBe('afe7c118dd217ccae4c10813613ac0d7566b1ef1');
  });

  it('defaults to the size workflow without refreshing the cache', () => {
    expect(parseJfbArgs([])).toEqual({ mode: 'size', refresh: false });
  });

  it('parses full mode, refresh, and an explicit Chrome path', () => {
    expect(
      parseJfbArgs(['--full', '--refresh', '--chrome', '/bin/chrome'])
    ).toEqual({
      mode: 'full',
      refresh: true,
      chromePath: '/bin/chrome',
    });
  });

  it('parses an explicit measured iteration count for full-mode smoke runs', () => {
    expect(parseJfbArgs(['--full', '--count', '1'])).toMatchObject({
      mode: 'full',
      count: 1,
    });
    expect(() => parseJfbArgs(['--count', '0'])).toThrow(
      '--count must be a positive integer'
    );
  });

  it('rejects unknown options and missing values', () => {
    expect(() => parseJfbArgs(['--wat'])).toThrow('Unknown option: --wat');
    expect(() => parseJfbArgs(['--chrome'])).toThrow(
      'Missing value for --chrome'
    );
  });

  it('uses a dedicated help control flow', () => {
    expect(() => parseJfbArgs(['--help'])).toThrow(HelpRequestedError);
    expect(renderJfbHelp()).toContain('pnpm benchmark:jfb');
  });

  it('discovers Chrome in precedence order', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'vuact-jfb-chrome-'));
    const explicit = join(dir, 'explicit-chrome');
    const fromEnvironment = join(dir, 'environment-chrome');
    const fallback = join(dir, 'fallback-chrome');
    await Promise.all(
      [explicit, fromEnvironment, fallback].map(async (file) => {
        await writeFile(file, '');
        await chmod(file, 0o755);
      })
    );

    await expect(
      findChrome(explicit, { CHROME_PATH: fromEnvironment }, [fallback])
    ).resolves.toBe(explicit);
    await expect(
      findChrome(undefined, { CHROME_PATH: fromEnvironment }, [fallback])
    ).resolves.toBe(fromEnvironment);
    await expect(findChrome(undefined, {}, [fallback])).resolves.toBe(fallback);
  });

  it('explains how to provide Chrome when discovery fails', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'vuact-jfb-missing-chrome-'));
    await mkdir(join(dir, 'missing'));

    await expect(
      findChrome(undefined, {}, [join(dir, 'missing', 'chrome')])
    ).rejects.toThrow('--chrome');
  });
});

describe('js-framework-benchmark process and upstream lifecycle', () => {
  it('returns command output and reports structured command failures', async () => {
    await expect(
      runCommand(process.execPath, ['-e', "console.log('ok')"], {})
    ).resolves.toMatchObject({ exitCode: 0, stdout: 'ok\n', stderr: '' });

    await expect(
      runCommand(
        process.execPath,
        ['-e', "console.error('broken'); process.exit(7)"],
        {}
      )
    ).rejects.toMatchObject({ exitCode: 7, stderr: 'broken\n' });
  });

  it('terminates descendant processes when aborted', async () => {
    if (process.platform === 'win32') return;
    const dir = await mkdtemp(join(tmpdir(), 'vuact-jfb-process-tree-'));
    const childPidFile = join(dir, 'child.pid');
    const parentPidFile = join(dir, 'parent.pid');
    const scriptFile = join(dir, 'parent.cjs');
    await writeFile(
      scriptFile,
      `const { spawn } = require('node:child_process');\n` +
        `const { writeFileSync } = require('node:fs');\n` +
        `const child = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)'], { stdio: 'ignore' });\n` +
        `writeFileSync(process.argv[2], String(child.pid));\n` +
        `setInterval(() => {}, 1000);\n`
    );
    const controller = new AbortController();
    const command = runCommand(process.execPath, [scriptFile, childPidFile], {
      signal: controller.signal,
      onStdout: () => undefined,
    });
    void command.catch(() => undefined);
    let childPid: number | undefined;
    try {
      const parentPid = await findProcessId(scriptFile);
      await writeFile(parentPidFile, String(parentPid));
      await new Promise((resolve) => setTimeout(resolve, 100));
      childPid = Number(await readFile(childPidFile, 'utf8'));
      controller.abort();
      await expect(command).rejects.toThrow('Command aborted');
      await new Promise((resolve) => setTimeout(resolve, 100));
      expect(isProcessAlive(childPid)).toBe(false);
    } finally {
      controller.abort();
      if (childPid && isProcessAlive(childPid)) {
        process.kill(childPid, 'SIGKILL');
      }
    }
  });

  it('retries process lookup when pgrep has not found it yet', async () => {
    let attempts = 0;
    const find = async () => {
      attempts += 1;
      if (attempts === 1) {
        throw Object.assign(new Error('not found'), { code: 1 });
      }
      return '4321\n';
    };

    await expect(findProcessId('slow-process', find)).resolves.toBe(4321);
    expect(attempts).toBe(2);
  });

  it('validates the remote, revision, and cleanliness of an upstream cache', async () => {
    const { repository, commit } = await createGitFixture();

    await expect(
      validateUpstreamCache(repository, {
        url: 'https://example.test/upstream.git',
        commit,
      })
    ).resolves.toBeUndefined();
    await expect(
      validateUpstreamCache(repository, {
        url: 'https://example.test/wrong.git',
        commit,
      })
    ).rejects.toThrow('remote URL mismatch');
    await expect(
      validateUpstreamCache(repository, {
        url: 'https://example.test/upstream.git',
        commit: '0000000000000000000000000000000000000000',
      })
    ).rejects.toThrow('commit mismatch');

    await writeFile(join(repository, 'dirty.txt'), 'dirty');
    await expect(
      validateUpstreamCache(repository, {
        url: 'https://example.test/upstream.git',
        commit,
      })
    ).rejects.toThrow('working tree is dirty');
  });

  it('copies a checked-out cache without requiring missing Git objects', async () => {
    const { repository } = await createGitFixture();
    const { stdout: blobOutput } = await execFileAsync(
      'git',
      ['rev-parse', 'HEAD:README.md'],
      { cwd: repository }
    );
    const blob = blobOutput.trim();
    await rm(join(repository, '.git/objects', blob.slice(0, 2), blob.slice(2)));
    const runRoot = await mkdtemp(join(tmpdir(), 'vuact-jfb-run-root-'));
    const copy = await createRunCopy(repository, runRoot);

    await expect(readFile(join(copy.path, 'README.md'), 'utf8')).resolves.toBe(
      'fixture\n'
    );
    await writeFile(join(copy.path, 'README.md'), 'changed\n');
    await expect(readFile(join(repository, 'README.md'), 'utf8')).resolves.toBe(
      'fixture\n'
    );

    await copy.dispose();
    await copy.dispose();
    await expect(
      readFile(join(copy.path, 'README.md'), 'utf8')
    ).rejects.toThrow();
  });
});

describe('js-framework-benchmark preparation', () => {
  it('injects local packages and the Vuact runtime-dom override', () => {
    const manifest = createVuactManifest(
      {
        name: 'fixture',
        dependencies: {
          vuact: '0.1.0-alpha.9',
          'vuact-dom': '0.1.0-alpha.9',
          vue: '^3.5.28',
        },
        devDependencies: { vite: '^7.0.5' },
      },
      {
        vuactTarball: '/packs/vuact.tgz',
        vuactDomTarball: '/packs/vuact-dom.tgz',
        vuactVersion: '0.1.0',
        vuactDomVersion: '0.1.0',
      }
    );

    expect(manifest).toMatchObject({
      dependencies: {
        vuact: 'file:/packs/vuact.tgz',
        'vuact-dom': 'file:/packs/vuact-dom.tgz',
        vue: '3.5.28',
      },
    });
    expect(manifest.overrides).toEqual({
      '@vue/reactivity': '3.5.28',
      '@vue/runtime-dom': 'npm:@vuact/runtime-dom@3.5.28-vuact.2',
      '@vue/server-renderer': '3.5.28',
    });
  });

  it('patches the pinned runner for a configurable port and unbatched full mode', async () => {
    const root = await mkdtemp(join(tmpdir(), 'vuact-jfb-patch-'));
    await mkdir(join(root, 'server'), { recursive: true });
    await mkdir(join(root, 'webdriver-ts', 'src'), { recursive: true });
    await writeFile(join(root, 'server', 'index.ts'), 'const PORT = 8080;\n');
    await writeFile(
      join(root, 'webdriver-ts', 'src', 'benchmarkRunner.ts'),
      'const options = {\n    port: 8080,\n};\n'
    );
    await writeFile(
      join(root, 'webdriver-ts', 'src', 'common.ts'),
      'export const config = {\n  ALLOW_BATCHING: true,\n};\n'
    );

    const patches = await patchOfficialRunner({ root, mode: 'full' });

    await expect(
      readFile(join(root, 'server', 'index.ts'), 'utf8')
    ).resolves.toContain('Number(process.env.PORT ?? 8080)');
    await expect(
      readFile(join(root, 'webdriver-ts', 'src', 'benchmarkRunner.ts'), 'utf8')
    ).resolves.toContain('Number(process.env.PORT ?? 8080)');
    await expect(
      readFile(join(root, 'webdriver-ts', 'src', 'common.ts'), 'utf8')
    ).resolves.toContain('ALLOW_BATCHING: false');
    expect(patches).toHaveLength(3);
  });

  it('rejects an unsupported upstream source layout', async () => {
    const root = await mkdtemp(join(tmpdir(), 'vuact-jfb-drift-'));
    await mkdir(join(root, 'server'), { recursive: true });
    await mkdir(join(root, 'webdriver-ts', 'src'), { recursive: true });
    await writeFile(join(root, 'server', 'index.ts'), 'changed');
    await writeFile(
      join(root, 'webdriver-ts', 'src', 'benchmarkRunner.ts'),
      'changed'
    );
    await writeFile(join(root, 'webdriver-ts', 'src', 'common.ts'), 'changed');

    await expect(patchOfficialRunner({ root, mode: 'size' })).rejects.toThrow(
      'unsupported upstream layout'
    );
  });
});

describe('js-framework-benchmark official runner', () => {
  it('allocates a free local port', async () => {
    const port = await findFreePort();
    const server = createServer();
    await new Promise<void>((resolve, reject) => {
      server.once('error', reject);
      server.listen(port, '127.0.0.1', resolve);
    });
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it('selects only the official size benchmark by default', () => {
    expect(buildBenchmarkArgs('size', 'keyed/example', '/bin/chrome')).toEqual(
      expect.arrayContaining([
        '--framework',
        'keyed/example',
        '--benchmark',
        '40_',
        '--count',
        '1',
        '--headless',
      ])
    );
    expect(
      buildBenchmarkArgs('full', 'keyed/example', '/bin/chrome')
    ).not.toContain('--benchmark');
    expect(
      buildBenchmarkArgs('full', 'keyed/example', '/bin/chrome', 1)
    ).toEqual(expect.arrayContaining(['--count', '1']));
  });

  it('requires a clean successful-run marker', () => {
    expect(() => validateBenchmarkLog('successful run\n')).not.toThrow();
    expect(() =>
      validateBenchmarkLog(
        'The following benchmarks failed:\nfailed\nsuccessful run\n'
      )
    ).toThrow('reported failures');
    expect(() => validateBenchmarkLog('finished')).toThrow(
      'missing successful run marker'
    );
  });

  it('collects the exact official size result set', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'vuact-jfb-results-'));
    for (const [id, value] of [
      ['41_size-uncompressed', 100],
      ['42_size-compressed', 40],
      ['43_first-paint', 20],
    ] as const) {
      await writeFile(
        join(dir, `fixture-v1-keyed_${id}.json`),
        JSON.stringify({
          framework: 'fixture-v1-keyed',
          benchmark: id,
          type: 'size',
          values: { DEFAULT: { median: value, values: [value] } },
        })
      );
    }

    await expect(
      collectOfficialResults({
        resultsDir: dir,
        frameworkPrefix: 'fixture-v1-keyed',
        mode: 'size',
      })
    ).resolves.toHaveLength(3);
    await expect(
      collectOfficialResults({
        resultsDir: dir,
        frameworkPrefix: 'missing',
        mode: 'size',
      })
    ).rejects.toThrow('missing official result');
  });
});

describe('js-framework-benchmark bundle analysis and reports', () => {
  it('measures raw, gzip, and Brotli bytes deterministically', () => {
    const measured = measureContent(Buffer.from('hello hello hello'));
    expect(measured.rawBytes).toBe(17);
    expect(measured.gzipBytes).toBeGreaterThan(0);
    expect(measured.brotliBytes).toBeGreaterThan(0);
  });

  it('classifies modules from most specific to fallback groups', () => {
    expect(classifyModule('/node_modules/vuact-dom/dist/client.js')).toBe(
      'vuact-dom'
    );
    expect(classifyModule('/node_modules/vuact/dist/index.js')).toBe('vuact');
    expect(
      classifyModule('/node_modules/@vue/runtime-core/dist/runtime-core.esm.js')
    ).toBe('vue-runtime');
    expect(classifyModule('/frameworks/keyed/demo/src/main.jsx')).toBe(
      'benchmark-app'
    );
    expect(classifyModule('/node_modules/random/index.js')).toBe('other');
  });

  it('attributes generated bytes to source-map modules', async () => {
    const sourceMap = {
      version: '3',
      file: 'bundle.js',
      sources: ['/node_modules/vuact/dist/a.js', '/src/main.jsx'],
      sourcesContent: ['export const a = 1;', 'console.log(a);'],
      names: [],
      mappings: 'AAAA,UCAA',
    };
    const modules = await analyzeBundleText('abcdefghijABCDEFGHIJ', sourceMap);

    expect(
      modules.map(({ id, group, rawBytes }) => ({ id, group, rawBytes }))
    ).toEqual([
      {
        id: '/node_modules/vuact/dist/a.js',
        group: 'vuact',
        rawBytes: 10,
      },
      { id: '/src/main.jsx', group: 'benchmark-app', rawBytes: 10 },
    ]);
  });

  it('compares framework totals and handles a zero baseline', () => {
    expect(
      compareFrameworkSizes(sizeReport('vuact', 150), sizeReport('react', 100))
    ).toMatchObject({ rawBytes: 50, rawRatio: 1.5 });
    expect(
      compareFrameworkSizes(sizeReport('vuact', 10), sizeReport('react', 0))
    ).toMatchObject({ rawRatio: null });
  });

  it('renders escaped markdown and a self-contained treemap', () => {
    const report = jfbReport();
    report.frameworks.vuact.modules[0]!.id = '<script>alert(1)</script>|x';
    const markdown = renderJfbMarkdown(report);
    const html = renderTreemapHtml(report);

    expect(markdown).toContain('Vuact / React');
    expect(markdown).toContain('\\|x');
    expect(html).toContain('Bundle composition');
    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).not.toContain('https://');
  });

  it('publishes a report atomically and keeps raw result files', async () => {
    const root = await mkdtemp(join(tmpdir(), 'vuact-jfb-report-'));
    const raw = join(root, 'source.json');
    await writeFile(raw, '{"ok":true}');
    const output = join(root, 'latest');

    await publishReportAtomically({
      outputDir: output,
      report: jfbReport(),
      rawFiles: [{ source: raw, name: 'vuact/source.json' }],
    });

    await expect(
      readFile(join(output, 'latest.json'), 'utf8')
    ).resolves.toContain('js-framework-benchmark');
    await expect(
      readFile(join(output, 'latest.md'), 'utf8')
    ).resolves.toContain('Vuact / React');
    await expect(
      readFile(join(output, 'treemap.html'), 'utf8')
    ).resolves.toContain('Bundle composition');
    await expect(
      readFile(join(output, 'raw/vuact/source.json'), 'utf8')
    ).resolves.toBe('{"ok":true}');
  });
});

describe('js-framework-benchmark orchestration', () => {
  it('publishes framework and server logs with raw result JSON', () => {
    expect(
      officialRawFiles({
        port: 1234,
        serverLogPath: '/logs/server.log',
        frameworks: {
          vuact: {
            framework: 'vuact',
            frameworkPrefix: 'vuact-v1',
            results: [
              {
                framework: 'vuact-v1',
                benchmark: '42_size-compressed',
                type: 'size',
                values: { DEFAULT: { median: 1, values: [1] } },
                sourcePath: '/results/vuact.json',
              },
            ],
            log: 'ok',
            logPath: '/logs/vuact.log',
          },
          react: {
            framework: 'react',
            frameworkPrefix: 'react-v1',
            results: [],
            log: 'ok',
            logPath: '/logs/react.log',
          },
        },
      })
    ).toEqual([
      { source: '/logs/server.log', name: 'server.log' },
      { source: '/logs/vuact.log', name: 'vuact/runner.log' },
      { source: '/results/vuact.json', name: 'vuact/vuact.json' },
      { source: '/logs/react.log', name: 'react/runner.log' },
    ]);
  });

  it('runs size stages in order and always disposes the run copy', async () => {
    const events: string[] = [];
    const report = jfbReport();

    await expect(
      runJfb(
        { mode: 'size', refresh: false, chromePath: '/chrome' },
        {
          workspaceRoot: '/workspace',
          ensureUpstreamCache: async () => {
            events.push('ensure-cache');
            return '/cache';
          },
          createRunCopy: async () => {
            events.push('create-run-copy');
            return {
              path: '/run',
              dispose: async () => {
                events.push('dispose-run-copy');
              },
            };
          },
          prepareBenchmark: async () => {
            events.push('prepare');
            return {} as never;
          },
          runOfficialBenchmarks: async () => {
            events.push('run-size');
            return {
              frameworks: {
                vuact: { results: [] },
                react: { results: [] },
              },
            } as never;
          },
          createReport: async () => {
            events.push('analyze');
            return report;
          },
          publishReport: async () => {
            events.push('publish');
          },
          findChrome: async () => '/chrome',
          output: () => undefined,
        }
      )
    ).resolves.toBe(report);

    expect(events).toEqual([
      'ensure-cache',
      'create-run-copy',
      'prepare',
      'run-size',
      'analyze',
      'publish',
      'dispose-run-copy',
    ]);
  });

  it('does not publish after a failed benchmark and still disposes', async () => {
    const events: string[] = [];
    await expect(
      runJfb(
        { mode: 'full', refresh: false, chromePath: '/chrome' },
        {
          workspaceRoot: '/workspace',
          ensureUpstreamCache: async () => '/cache',
          createRunCopy: async () => ({
            path: '/run',
            dispose: async () => {
              events.push('dispose');
            },
          }),
          prepareBenchmark: async () => ({}) as never,
          runOfficialBenchmarks: async () => {
            throw new Error('benchmark failed');
          },
          createReport: async () => jfbReport(),
          publishReport: async () => {
            events.push('publish');
          },
          findChrome: async () => '/chrome',
          output: () => undefined,
        }
      )
    ).rejects.toThrow('benchmark failed');
    expect(events).toEqual(['dispose']);
  });
});

async function createGitFixture() {
  const repository = await mkdtemp(join(tmpdir(), 'vuact-jfb-upstream-'));
  await writeFile(join(repository, 'README.md'), 'fixture\n');
  await execFileAsync('git', ['init', '-q'], { cwd: repository });
  await execFileAsync(
    'git',
    ['config', 'user.email', 'benchmark@example.test'],
    { cwd: repository }
  );
  await execFileAsync('git', ['config', 'user.name', 'Benchmark Test'], {
    cwd: repository,
  });
  await execFileAsync(
    'git',
    ['remote', 'add', 'origin', 'https://example.test/upstream.git'],
    { cwd: repository }
  );
  await execFileAsync('git', ['add', 'README.md'], { cwd: repository });
  await execFileAsync('git', ['commit', '-qm', 'fixture'], { cwd: repository });
  const { stdout } = await execFileAsync('git', ['rev-parse', 'HEAD'], {
    cwd: repository,
  });
  return { repository, commit: stdout.trim() };
}

async function findProcessId(
  marker: string,
  find: () => Promise<string> = async () => {
    const { stdout } = await execFileAsync('pgrep', ['-f', marker]);
    return stdout;
  }
) {
  for (let attempt = 0; attempt < 300; attempt += 1) {
    try {
      const pid = Number((await find()).trim().split('\n')[0]);
      if (pid) return pid;
    } catch (error) {
      if (
        typeof error !== 'object' ||
        error === null ||
        !('code' in error) ||
        error.code !== 1
      ) {
        throw error;
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  throw new Error(`Timed out waiting for process ${marker}`);
}

function isProcessAlive(pid: number) {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

function sizeReport(
  framework: 'vuact' | 'react',
  rawBytes: number
): FrameworkSizeReport {
  return {
    framework,
    official: {},
    assets: { rawBytes, gzipBytes: rawBytes, brotliBytes: rawBytes },
    modules: [
      {
        id: '/src/main.ts',
        group: 'benchmark-app',
        rawBytes,
        gzipBytes: rawBytes,
        brotliBytes: rawBytes,
      },
    ],
    groups: {
      'vuact-dom': { rawBytes: 0, gzipBytes: 0, brotliBytes: 0 },
      vuact: { rawBytes: 0, gzipBytes: 0, brotliBytes: 0 },
      'vue-runtime': { rawBytes: 0, gzipBytes: 0, brotliBytes: 0 },
      'benchmark-app': { rawBytes, gzipBytes: rawBytes, brotliBytes: rawBytes },
      other: { rawBytes: 0, gzipBytes: 0, brotliBytes: 0 },
    },
  };
}

function jfbReport(): JfbReport {
  const vuact = sizeReport('vuact', 150);
  const react = sizeReport('react', 100);
  return {
    kind: 'js-framework-benchmark',
    createdAt: '2026-08-22T00:00:00.000Z',
    environment: { node: 'v-test' },
    config: {
      mode: 'size',
      upstreamUrl: 'upstream',
      upstreamCommit: 'commit',
      vuactCommit: 'vuact-commit',
      chromePath: '/chrome',
      compatibilityPatches: [],
    },
    frameworks: { vuact, react },
    comparison: compareFrameworkSizes(vuact, react),
  };
}
