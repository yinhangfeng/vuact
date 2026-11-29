import { existsSync, readFileSync, rmSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const rootDir = join(import.meta.dirname, '../../..');
const tempDir = join(rootDir, 'scripts/temp/upstream-tool-test');
const sourceRepoDir = join(tempDir, 'source-repo');
const portName = 'upstream-test-ui';
const portDir = join(rootDir, 'ports', portName);
const configPath = join(portDir, '.vuact-port/config.json');
const upstreamDir = join(portDir, '.vuact-port/upstream');

function git(args, cwd) {
  return execFileSync('git', args, {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
}

async function createSourceRepo() {
  await mkdir(sourceRepoDir, { recursive: true });
  git(['init', '--initial-branch=main'], sourceRepoDir);
  await writeFile(join(sourceRepoDir, 'README.md'), 'first\n');
  git(['add', 'README.md'], sourceRepoDir);
  git(
    [
      '-c',
      'user.name=Vuact Test',
      '-c',
      'user.email=vuact@example.com',
      'commit',
      '-m',
      'first',
    ],
    sourceRepoDir
  );
}

async function writePortConfig(sourceRepository = sourceRepoDir) {
  await mkdir(join(portDir, '.vuact-port'), { recursive: true });
  await writeFile(
    configPath,
    JSON.stringify(
      {
        schemaVersion: 1,
        portName,
        packageName: '@vuact/upstream-test-ui',
        sourcePackage: '@scope/react-ui',
        sourceRepository,
        upstream: {
          path: '.vuact-port/upstream',
        },
      },
      null,
      2
    )
  );
}

function runUpstreamSync(port = portName) {
  return spawnSync(
    process.execPath,
    ['port-tools/upstream/src/index.js', 'sync', '--port', port],
    {
      cwd: rootDir,
      encoding: 'utf8',
    }
  );
}

beforeEach(async () => {
  rmSync(tempDir, { recursive: true, force: true });
  rmSync(portDir, { recursive: true, force: true });
  await createSourceRepo();
});

afterEach(() => {
  rmSync(tempDir, { recursive: true, force: true });
  rmSync(portDir, { recursive: true, force: true });
});

describe('port upstream sync', () => {
  it('upstream 目录不存在时 clone source repository 并输出 revision', async () => {
    await writePortConfig();
    const expectedRevision = git(['rev-parse', 'HEAD'], sourceRepoDir);

    const result = runUpstreamSync();

    expect(result.status, result.stderr || result.stdout).toBe(0);
    expect(existsSync(join(upstreamDir, '.git'))).toBe(true);
    expect(git(['rev-parse', 'HEAD'], upstreamDir)).toBe(expectedRevision);
    expect(result.stdout).toContain(expectedRevision);
  });

  it('upstream 目录已存在时更新到 source repository 最新 revision', async () => {
    await writePortConfig();
    expect(runUpstreamSync().status).toBe(0);

    await writeFile(join(sourceRepoDir, 'README.md'), 'second\n');
    git(['add', 'README.md'], sourceRepoDir);
    git(
      [
        '-c',
        'user.name=Vuact Test',
        '-c',
        'user.email=vuact@example.com',
        'commit',
        '-m',
        'second',
      ],
      sourceRepoDir
    );
    const nextRevision = git(['rev-parse', 'HEAD'], sourceRepoDir);

    const result = runUpstreamSync();

    expect(result.status, result.stderr || result.stdout).toBe(0);
    expect(git(['rev-parse', 'HEAD'], upstreamDir)).toBe(nextRevision);
    expect(result.stdout).toContain(nextRevision);
  });

  it('sourceRepository 缺失时输出可行动错误', async () => {
    await writePortConfig(undefined);
    const config = JSON.parse(readFileSync(configPath, 'utf8'));
    delete config.sourceRepository;
    await writeFile(configPath, `${JSON.stringify(config, null, 2)}\n`);

    const result = runUpstreamSync();

    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain('sourceRepository');
  });

  it('port 不存在时输出配置路径错误', () => {
    const result = runUpstreamSync('missing-ui');

    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain('ports/missing-ui/.vuact-port/config.json');
  });

  it('upstream 目录已存在但不是 git 仓库时输出可行动错误', async () => {
    await writePortConfig();
    await mkdir(upstreamDir, { recursive: true });
    await writeFile(join(upstreamDir, 'README.md'), 'not git\n');

    const result = runUpstreamSync();

    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain('不是 git 仓库');
  });
});
