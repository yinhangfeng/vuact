import { cp, mkdtemp, mkdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { CACHE_ROOT, UPSTREAM_COMMIT, UPSTREAM_URL } from './constants';
import { runCommand } from './process';

export interface UpstreamIdentity {
  url: string;
  commit: string;
}

export async function validateUpstreamCache(
  path: string,
  expected: UpstreamIdentity
) {
  const remote = (
    await runCommand('git', ['remote', 'get-url', 'origin'], { cwd: path })
  ).stdout.trim();
  if (remote !== expected.url) {
    throw new Error(
      `Upstream remote URL mismatch: expected ${expected.url}, got ${remote}`
    );
  }

  const commit = (
    await runCommand('git', ['rev-parse', 'HEAD'], { cwd: path })
  ).stdout.trim();
  if (commit !== expected.commit) {
    throw new Error(
      `Upstream commit mismatch: expected ${expected.commit}, got ${commit}`
    );
  }

  const status = (
    await runCommand('git', ['status', '--porcelain'], { cwd: path })
  ).stdout.trim();
  if (status) {
    throw new Error('Upstream working tree is dirty; use --refresh');
  }
}

export async function ensureUpstreamCache(options: { refresh: boolean }) {
  const upstreamPath = join(CACHE_ROOT, 'upstream');
  if (options.refresh) {
    await rm(upstreamPath, { recursive: true, force: true });
  }

  try {
    await validateUpstreamCache(upstreamPath, {
      url: UPSTREAM_URL,
      commit: UPSTREAM_COMMIT,
    });
    return upstreamPath;
  } catch (error) {
    if (!options.refresh && (await pathExists(upstreamPath))) {
      throw error;
    }
  }

  await mkdir(CACHE_ROOT, { recursive: true });
  await runCommand(
    'git',
    [
      'clone',
      '--filter=blob:none',
      '--no-checkout',
      UPSTREAM_URL,
      upstreamPath,
    ],
    {}
  );
  await runCommand('git', ['fetch', '--depth=1', 'origin', UPSTREAM_COMMIT], {
    cwd: upstreamPath,
  });
  await runCommand('git', ['checkout', '--detach', UPSTREAM_COMMIT], {
    cwd: upstreamPath,
  });
  await validateUpstreamCache(upstreamPath, {
    url: UPSTREAM_URL,
    commit: UPSTREAM_COMMIT,
  });
  return upstreamPath;
}

export async function createRunCopy(
  cachePath: string,
  runRoot = join(CACHE_ROOT, 'run')
) {
  await mkdir(runRoot, { recursive: true });
  const path = await mkdtemp(join(runRoot, 'run-'));
  await cp(cachePath, path, {
    recursive: true,
    force: true,
    filter: (source) => !source.split(/[/\\]/).includes('.git'),
  });

  let disposed = false;
  return {
    path,
    async dispose() {
      if (disposed) return;
      disposed = true;
      await removeRunCopy(path);
    },
  };
}

export async function removeRunCopy(path: string) {
  await rm(path, { recursive: true, force: true });
}

async function pathExists(path: string) {
  try {
    await runCommand('git', ['rev-parse', '--git-dir'], { cwd: path });
    return true;
  } catch {
    return false;
  }
}
