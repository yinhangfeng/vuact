import { existsSync } from 'node:fs';
import { mkdir, readFile } from 'node:fs/promises';
import { basename, dirname, join, normalize } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const upstreamDir = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const rootDir = join(upstreamDir, '..', '..');

function parseCliArgs() {
  const args = process.argv.slice(process.argv[2] === '--' ? 3 : 2);
  const command = args[0];
  const { values, positionals } = parseArgs({
    args: args.slice(command ? 1 : 0),
    allowPositionals: true,
    options: {
      port: {
        type: 'string',
      },
    },
  });
  return {
    command,
    port: values.port ?? positionals[0],
  };
}

function normalizePortName(name) {
  const normalized = normalize(name).replace(/\\/g, '/');
  const raw = normalized.startsWith('ports/') ? basename(normalized) : name;
  return raw
    .replace(/^@/, '')
    .replace(/^vuact\//, '')
    .replace(/^@?vuact\//, '')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
}

function runGit(args, options = {}) {
  const result = spawnSync('git', args, {
    cwd: options.cwd,
    encoding: 'utf8',
    shell: process.platform === 'win32',
  });
  if (result.status !== 0) {
    throw new Error(
      `git ${args.join(' ')} 执行失败：${result.stderr || result.stdout}`
    );
  }
  return result.stdout.trim();
}

async function readPortConfig(portName) {
  const portDir = join(rootDir, 'ports', portName);
  const configPath = join(portDir, '.vuact-port/config.json');
  if (!existsSync(configPath)) {
    throw new Error(
      `找不到 port 配置：ports/${portName}/.vuact-port/config.json`
    );
  }

  const config = JSON.parse(await readFile(configPath, 'utf8'));
  if (!config.sourceRepository) {
    throw new Error(
      `ports/${portName}/.vuact-port/config.json 缺少 sourceRepository`
    );
  }
  return {
    portDir,
    sourceRepository: config.sourceRepository,
    upstreamPath: config.upstream?.path ?? '.vuact-port/upstream',
  };
}

function assertUpstreamDirectory(upstreamPath) {
  if (!existsSync(upstreamPath)) {
    return;
  }
  // upstream 位于当前 monorepo 内，不能只依赖 rev-parse，避免误识别父级仓库。
  if (!existsSync(join(upstreamPath, '.git'))) {
    throw new Error(`${upstreamPath} 已存在，但不是 git 仓库`);
  }
  const isGitWorktree = runGit(['rev-parse', '--is-inside-work-tree'], {
    cwd: upstreamPath,
  });
  if (isGitWorktree !== 'true') {
    throw new Error(`${upstreamPath} 已存在，但不是 git 仓库`);
  }
}

async function syncUpstream(portName) {
  const { portDir, sourceRepository, upstreamPath } =
    await readPortConfig(portName);
  const targetDir = join(portDir, upstreamPath);

  if (!existsSync(targetDir)) {
    await mkdir(dirname(targetDir), { recursive: true });
    runGit(['clone', sourceRepository, targetDir], { cwd: rootDir });
  } else {
    assertUpstreamDirectory(targetDir);
    runGit(['fetch', '--prune'], { cwd: targetDir });
    runGit(['pull', '--ff-only'], { cwd: targetDir });
  }

  const revision = runGit(['rev-parse', 'HEAD'], { cwd: targetDir });
  console.log(`upstream revision: ${revision}`);
  return revision;
}

async function main() {
  const args = parseCliArgs();
  if (args.command !== 'sync' || !args.port) {
    throw new Error('用法：pnpm port:upstream sync --port <lib>');
  }

  const portName = normalizePortName(args.port);
  if (!portName) {
    throw new Error(`无法从 "${args.port}" 推导出有效的 port 名称`);
  }

  await syncUpstream(portName);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
