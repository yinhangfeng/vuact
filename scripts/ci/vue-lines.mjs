#!/usr/bin/env node
/**
 * Vue 版本线的本地入口 + CI 复用入口。
 *
 * 两个子命令：
 *
 *   run <line>            本地跑一条线：pin overrides → pnpm install → 三套上游
 *                         套件 → 恢复工作区。跑完工作区回到跑之前的状态，
 *                         可以随时重复，不会把你的改动（或 lockfile）留在里面。
 *
 *   publish <line> --branch <branch>
 *                         复刻 .github/workflows/vue-lines.yml 的分支生成：
 *                         从 base（默认 origin/next）拉一份、pin overrides、
 *                         `pnpm install --lockfile-only` 重算 lockfile、提交、
 *                         force push 到 <branch>，最后 dispatch 该分支的 ci.yaml
 *                         并 watch 到结束（--no-dispatch 跳过）。
 *
 * CI 里 workflow 只做 setup，然后调 `publish`，保证「CI 怎么生成分支」和「本地
 * 怎么生成分支」是同一份实现，不会各写一遍然后慢慢漂移。
 *
 * 用法：
 *   node scripts/ci/vue-lines.mjs run 3.6
 *   node scripts/ci/vue-lines.mjs run 3.5.13
 *   node scripts/ci/vue-lines.mjs publish 3.6-latest --branch ci/vue-3.6
 *   node scripts/ci/vue-lines.mjs publish 3.5.13 --branch ci/vue-3.5.13 --no-dispatch
 *   node scripts/ci/vue-lines.mjs publish 3.6 --branch ci/vue-3.6 --dry-run
 *
 * 注意：`run` 会临时改 pnpm-workspace.yaml / pnpm-lock.yaml / node_modules，
 * 要求工作区干净（否则拒绝执行），结束时自动 checkout 回原样。
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const PIN_SCRIPT = join(ROOT, 'scripts/ci/pin-vue-version.mjs');
const RESTORE_FILES = ['pnpm-workspace.yaml', 'pnpm-lock.yaml'];
const SUITES = ['test:vuact', 'test:react18', 'test:react19'];

function sh(command, args, { env } = {}) {
  execFileSync(command, args, {
    cwd: ROOT,
    stdio: 'inherit',
    env: { ...process.env, ...env },
  });
}

function capture(command, args) {
  return execFileSync(command, args, { cwd: ROOT, encoding: 'utf8' }).trim();
}

function git(...args) {
  return capture('git', args);
}

function assertCleanTree(what) {
  const dirty = git('status', '--porcelain');
  if (dirty) {
    console.error(
      `[vue-lines] ${what}需要干净的工作区，当前有未提交改动：\n${dirty}\n` +
        '先 commit / stash 再跑'
    );
    process.exit(1);
  }
}

function pinnedVue() {
  const source = readFileSync(join(ROOT, 'pnpm-workspace.yaml'), 'utf8');
  const match = source.match(/^\s*vue:\s*(.+)$/m);
  return match ? match[1].trim() : 'unknown';
}

function pin(line) {
  sh('node', [PIN_SCRIPT, line]);
}

function restoreWorkspace() {
  sh('git', ['checkout', '--', ...RESTORE_FILES]);
  // lockfile 回到默认线后，node_modules 也得跟着回默认线
  sh('pnpm', ['install', '--no-frozen-lockfile']);
}

function runLine(line) {
  assertCleanTree('run');
  let failed = false;
  try {
    pin(line);
    sh('pnpm', ['install', '--no-frozen-lockfile']);
    console.log(`\n[vue-lines] ${line} → vue ${pinnedVue()}，开始跑上游套件\n`);
    for (const suite of SUITES) {
      console.log(`\n[vue-lines] pnpm ${suite}`);
      sh('pnpm', [suite]);
    }
  } catch (error) {
    failed = true;
    console.error(`\n[vue-lines] ${line} 上有套件失败`);
  } finally {
    console.log('\n[vue-lines] 恢复工作区到默认线…');
    restoreWorkspace();
  }
  if (failed) {
    process.exit(1);
  }
  console.log(`\n[vue-lines] ${line} 通过 ✅（工作区已恢复）`);
}

function publishLine(line, branch, { base, dryRun, noDispatch }) {
  assertCleanTree('publish');
  if (!branch) {
    console.error('[vue-lines] publish 需要 --branch <branch>');
    process.exit(2);
  }

  sh('git', ['fetch', '--quiet', 'origin', base]);
  const baseSha = git('rev-parse', '--short', `origin/${base}`);
  // 在 detached HEAD 上做提交：既不动本地 base 分支，也不留 ci/* 本地引用
  sh('git', ['checkout', '--quiet', '--detach', `origin/${base}`]);

  let pushed = false;
  try {
    pin(line);
    const version = pinnedVue();
    sh('pnpm', ['install', '--lockfile-only', '--no-frozen-lockfile']);

    sh('git', ['add', '-A']);
    let changed = true;
    try {
      git('diff', '--cached', '--quiet');
      changed = false;
    } catch {
      changed = true;
    }
    if (!changed) {
      console.log(
        `[vue-lines] ${base} 已经等于 ${line}（vue ${version}），不建分支`
      );
      return;
    }

    sh('git', [
      '-c',
      'user.name=vue-lines',
      '-c',
      'user.email=vue-lines@users.noreply.github.com',
      'commit',
      '--quiet',
      '-m',
      `chore: pin vue ${version} (from ${base}@${baseSha})`,
    ]);
    const sha = git('rev-parse', '--short', 'HEAD');
    console.log(
      `[vue-lines] ${branch} ← ${sha}（vue ${version}，base ${base}@${baseSha}）`
    );

    if (dryRun) {
      console.log('[vue-lines] --dry-run：不 push、不 dispatch');
      return;
    }

    sh('git', ['push', '--force', 'origin', `HEAD:refs/heads/${branch}`]);
    pushed = true;
  } finally {
    sh('git', ['checkout', '--quiet', base]);
  }

  if (!pushed || noDispatch) {
    return;
  }
  dispatchBranchCi(branch);
}

function dispatchBranchCi(branch) {
  const env = { GH_TOKEN: process.env.GH_TOKEN || process.env.GITHUB_TOKEN };
  const listRuns = () =>
    capture('gh', [
      'run',
      'list',
      '--workflow',
      'ci.yaml',
      '--branch',
      branch,
      '--limit',
      '1',
      '--json',
      'databaseId',
      '-q',
      '.[0].databaseId',
    ]);

  let previous = '';
  try {
    previous = listRuns();
  } catch {
    previous = '';
  }
  sh('gh', ['workflow', 'run', 'ci.yaml', '--ref', branch], { env });

  let runId = '';
  for (let attempt = 0; attempt < 36; attempt += 1) {
    execFileSync('sleep', ['10']);
    const current = (() => {
      try {
        return listRuns();
      } catch {
        return '';
      }
    })();
    if (current && current !== previous) {
      runId = current;
      break;
    }
  }
  if (!runId) {
    console.error(`[vue-lines] 没有等到 ${branch} 上的 ci.yaml 启动`);
    process.exit(1);
  }
  sh('gh', ['run', 'watch', runId, '--exit-status', '--interval', '20'], {
    env,
  });
}

const argv = process.argv.slice(2);
const [subcommand, line] = argv;
const flags = argv.slice(2);

function flagValue(name, fallback) {
  const index = flags.indexOf(name);
  return index >= 0 && flags[index + 1] ? flags[index + 1] : fallback;
}

if (!subcommand || subcommand === '--help' || subcommand === '-h') {
  console.error(
    'usage: node scripts/ci/vue-lines.mjs <run|publish> <line> [--branch <name>] [--base next] [--dry-run] [--no-dispatch]'
  );
  process.exit(subcommand ? 0 : 2);
}
if (!line) {
  console.error('[vue-lines] 缺版本线参数，例如 3.6 / 3.5.13 / 3.6-latest');
  process.exit(2);
}

if (subcommand === 'run') {
  runLine(line);
} else if (subcommand === 'publish') {
  publishLine(line, flagValue('--branch'), {
    base: flagValue('--base', 'next'),
    dryRun: flags.includes('--dry-run'),
    noDispatch: flags.includes('--no-dispatch'),
  });
} else {
  console.error(`[vue-lines] 未知子命令 ${subcommand}`);
  process.exit(2);
}
