#!/usr/bin/env node
/**
 * 从临时分支发布预发布版（alpha / beta / rc / next）。
 *
 * 与 `scripts/release.js` 的区别：那条路径在**当前分支**上改版本号、提交、打 tag，
 * 所以每发一次预发布，主线就会多一条 `release: vX.Y.Z-alpha.N`。预发布只是给验证
 * 用的，不该污染主线历史，因此这里照搬 dsh-lab 的做法：
 *
 * 1. 从 `--from`（默认 HEAD）拉一个临时 worktree，新建 `release/<channel>-<version>`；
 * 2. 只在这个 worktree 里改根 `package.json` 与 `packages/*` 的 version；
 * 3. 提交 `chore(release): v<version>`、打 tag `v<version>`；
 * 4. `--atomic` 一起推临时分支和 tag —— tag 指向的提交必须已在远端，否则
 *    `actions/checkout` 取不到代码，发布必然失败；
 * 5. 删掉远端与本地临时分支。tag 仍然把那笔 release 提交钉住，CI 由 tag 触发。
 *
 * 主线分支因此不产生提交、版本号也不变；`pnpm release`（正式版）保持原样。
 *
 * 用法：
 *   node scripts/release/prerelease.mjs alpha [--base 0.3.3 | --bump patch|minor|major]
 *                                          [--from <git-ref>] [--dry-run]
 *
 * 版本推导：以已知 tag 里最高的 `major.minor.patch` 为基线；最高版本线已经发过
 * 稳定版时默认进到下一条 patch 线，否则就停在当前线；再取该线该通道下一个序号。
 * `--base` / `--bump` 用来显式覆盖这两步。
 */
import { execFileSync } from 'node:child_process';
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import semver from 'semver';

/** 预发布通道 = 版本号里的 prerelease 前缀 = npm dist-tag。 */
const CHANNELS = new Set(['alpha', 'beta', 'rc', 'next']);
const BUMP_KINDS = new Set(['patch', 'minor', 'major']);
const USAGE =
  'Usage: node scripts/release/prerelease.mjs <alpha|beta|rc|next> ' +
  '[--base X.Y.Z | --bump patch|minor|major] [--from <git-ref>] [--dry-run]';

function fail(message) {
  throw new Error(`${message}\n${USAGE}`);
}

export function git(args, options = {}) {
  return execFileSync('git', args, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    ...options,
  }).trim();
}

export function parseArgs(argv) {
  const parsed = {
    channel: undefined,
    base: undefined,
    bump: undefined,
    from: 'HEAD',
    dryRun: false,
    help: false,
  };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--help' || arg === '-h') return { help: true };
    if (arg === '--dry-run') {
      parsed.dryRun = true;
      continue;
    }
    if (arg === '--base' || arg === '--bump' || arg === '--from') {
      const value = argv[index + 1];
      if (value === undefined || value.startsWith('--')) {
        fail(`${arg} 需要一个值`);
      }
      parsed[arg.slice(2)] = value;
      index += 1;
      continue;
    }
    if (arg.startsWith('--')) fail(`未知参数 ${arg}`);
    if (parsed.channel !== undefined) fail(`多余的参数 ${arg}`);
    parsed.channel = arg;
  }
  if (parsed.channel === undefined) fail('缺少发布通道');
  if (!CHANNELS.has(parsed.channel)) {
    fail(`未知通道 ${parsed.channel}（可选 ${[...CHANNELS].join(' | ')}）`);
  }
  if (parsed.base !== undefined && parsed.bump !== undefined) {
    fail('--base 与 --bump 只能给一个');
  }
  if (parsed.base !== undefined) {
    const parsedBase = semver.parse(parsed.base);
    if (
      parsedBase === null ||
      parsedBase.prerelease.length > 0 ||
      parsedBase.build.length > 0
    ) {
      fail(`--base 必须是稳定的 major.minor.patch：${parsed.base}`);
    }
  }
  if (parsed.bump !== undefined && !BUMP_KINDS.has(parsed.bump)) {
    fail(`未知的 bump 类型 ${parsed.bump}`);
  }
  return parsed;
}

/** packages/ 下所有非 private 包 —— 与 `scripts/release.js` 的取法保持一致。 */
export function readPublishablePackages(root) {
  const packagesDir = join(root, 'packages');
  const packages = [];
  for (const name of readdirSync(packagesDir)) {
    if (!statSync(join(packagesDir, name)).isDirectory()) continue;
    const directory = `packages/${name}`;
    const manifestPath = join(root, directory, 'package.json');
    if (!existsSync(manifestPath)) continue;
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
    if (manifest.private === true) continue;
    if (
      typeof manifest.name !== 'string' ||
      typeof manifest.version !== 'string'
    ) {
      fail(`${directory}/package.json 缺少 name/version`);
    }
    packages.push({
      directory,
      name: manifest.name,
      version: manifest.version,
    });
  }
  if (packages.length === 0) fail('packages/ 下没有可发布的包');
  return packages;
}

/** 可发布包必须同版本发布，否则 tag 校验与互相依赖都会对不上。 */
export function assertLockstep(packages) {
  const versions = [...new Set(packages.map((entry) => entry.version))];
  if (versions.length !== 1) {
    fail(`packages/ 版本不一致：${versions.join(', ')}；先让它们对齐再预发布`);
  }
  return versions[0];
}

/** 解析 `git tag --list` 或 `git ls-remote --tags` 的输出，只留合法 semver。 */
export function parseTagList(output) {
  const versions = new Set();
  for (const line of String(output).split('\n')) {
    const token = line.trim().split(/\s+/).pop();
    if (!token) continue;
    const name = token.replace(/^refs\/tags\//, '');
    if (!name.startsWith('v')) continue;
    const version = semver.valid(name.slice(1));
    if (version !== null) versions.add(version);
  }
  return [...versions];
}

/**
 * 本地 + 远端 tag 合并后的已发布版本集合。
 *
 * 发布只经由 tag 触发 CI，所以 tag 就是「已经发到 npm 的版本」的权威来源；
 * 远端读不到时退化成只用本地 tag，并显式告警（可能撞号）。
 */
export function listReleaseTags(
  root,
  exec = (args) => git(args, { cwd: root })
) {
  const versions = new Set(parseTagList(exec(['tag', '--list', 'v*'])));
  try {
    for (const version of parseTagList(
      exec(['ls-remote', '--tags', 'origin', 'refs/tags/v*'])
    )) {
      versions.add(version);
    }
  } catch {
    console.warn(
      '⚠️  读取远端 tag 失败，只能按本地 tag 算版本，注意可能撞号。'
    );
  }
  return [...versions];
}

export function distTagForVersion(version) {
  const parsed = semver.parse(version);
  if (parsed === null) fail(`非法版本号 ${version}`);
  if (parsed.prerelease.length === 0) return 'latest';
  const channel = parsed.prerelease[0];
  if (!CHANNELS.has(channel)) {
    fail(`预发布通道 ${String(channel)} 不受支持，dist-tag 无处可落`);
  }
  return channel;
}

/**
 * @param {{
 *   channel: string,
 *   knownVersions?: string[],
 *   latestStable?: string,
 *   base?: string,
 *   bump?: string,
 * }} options
 * @returns {{ version: string, base: string, channel: string, sequence: number }}
 */
export function planPrereleaseVersion({
  channel,
  knownVersions = [],
  latestStable,
  base,
  bump,
} = {}) {
  if (!CHANNELS.has(channel)) fail(`未知通道 ${channel}`);
  if (base !== undefined && bump !== undefined)
    fail('--base 与 --bump 只能给一个');

  const parsedKnown = [];
  for (const candidate of knownVersions) {
    const parsedVersion = semver.parse(candidate);
    if (parsedVersion !== null) parsedKnown.push(parsedVersion);
  }
  const cores = [
    ...new Set(
      parsedKnown.map((entry) => `${entry.major}.${entry.minor}.${entry.patch}`)
    ),
  ].sort(semver.compare);
  const highestCore = cores.at(-1);

  let resolvedBase;
  if (base !== undefined) {
    const parsedBase = semver.parse(base);
    if (
      parsedBase === null ||
      parsedBase.prerelease.length > 0 ||
      parsedBase.build.length > 0
    ) {
      fail(`--base 必须是稳定的 major.minor.patch：${base}`);
    }
    resolvedBase = `${parsedBase.major}.${parsedBase.minor}.${parsedBase.patch}`;
  } else {
    if (highestCore === undefined) {
      fail('没有任何版本/tag 可参考，请显式传 --base');
    }
    if (bump !== undefined) {
      resolvedBase = semver.inc(highestCore, bump);
    } else {
      const parsedLatest =
        latestStable === undefined ? null : semver.parse(latestStable);
      const stableCaughtUp =
        parsedLatest !== null &&
        parsedLatest.prerelease.length === 0 &&
        `${parsedLatest.major}.${parsedLatest.minor}.${parsedLatest.patch}` ===
          highestCore;
      resolvedBase = stableCaughtUp
        ? semver.inc(highestCore, 'patch')
        : highestCore;
    }
  }

  let highestSequence = -1;
  for (const entry of parsedKnown) {
    const core = `${entry.major}.${entry.minor}.${entry.patch}`;
    if (core !== resolvedBase) continue;
    if (entry.prerelease.length !== 2) continue;
    if (entry.prerelease[0] !== channel) continue;
    const sequence = Number(entry.prerelease[1]);
    if (!Number.isInteger(sequence)) continue;
    highestSequence = Math.max(highestSequence, sequence);
  }
  const sequence = highestSequence + 1;
  return {
    version: `${resolvedBase}-${channel}.${sequence}`,
    base: resolvedBase,
    channel,
    sequence,
  };
}

/** 只改版本号字段：依赖区间、lockfile 都不动（与 `scripts/release.js` 一致）。 */
export function writeVersions(root, version) {
  const parsed = semver.parse(version);
  if (parsed === null) fail(`非法版本号 ${version}`);
  const manifestPaths = [
    join(root, 'package.json'),
    ...readPublishablePackages(root).map((entry) =>
      join(root, entry.directory, 'package.json')
    ),
  ];
  for (const manifestPath of manifestPaths) {
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
    manifest.version = parsed.version;
    writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  }
  return manifestPaths;
}

function releaseWorkflowUrl(root) {
  try {
    const remote = git(['remote', 'get-url', 'origin'], { cwd: root });
    const match = /github\.com[:/]([^/]+)\/(.+?)(?:\.git)?$/.exec(remote);
    if (match !== null) {
      return `https://github.com/${match[1]}/${match[2]}/actions/workflows/release.yaml`;
    }
  } catch {
    // 没有远端或不是 GitHub：下面返回 null，调用方少打一行链接。
  }
  return null;
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    console.log(USAGE);
    return;
  }

  const repoRoot = git(['rev-parse', '--show-toplevel']);
  const dirty = git(['status', '--porcelain'], { cwd: repoRoot });
  if (dirty !== '') fail(`工作区不干净，先提交或 stash：\n${dirty}`);

  const sourceSha = git(['rev-parse', '--verify', `${options.from}^{commit}`], {
    cwd: repoRoot,
  });
  const packages = readPublishablePackages(repoRoot);
  const currentVersion = assertLockstep(packages);
  const versions = listReleaseTags(repoRoot);
  const stableVersions = versions
    .filter((version) => semver.prerelease(version) === null)
    .sort(semver.compare);
  const plan = planPrereleaseVersion({
    channel: options.channel,
    knownVersions: versions,
    latestStable: stableVersions.at(-1),
    base: options.base,
    bump: options.bump,
  });

  const tag = `v${plan.version}`;
  if (versions.includes(plan.version))
    fail(`tag ${tag} 已存在，先确认要不要删掉旧 tag`);
  const branch = `release/${plan.channel}-${plan.version}`;
  const distTag = distTagForVersion(plan.version);

  console.log(
    `发布计划：${packages.map((entry) => `${entry.name}@${plan.version}`).join(', ')}`
  );
  console.log(
    `  tag ${tag}（npm dist-tag ${distTag}）← ${sourceSha.slice(0, 7)}，包内当前版本 ${currentVersion}`
  );
  console.log(`  临时分支 ${branch}：推完即删，主线不产生提交、版本号不变`);
  if (options.dryRun) {
    console.log('（--dry-run，未产生任何提交/推送）');
    return;
  }

  const tempParent = mkdtempSync(join(tmpdir(), 'vuact-release-'));
  const tempWorktree = join(tempParent, 'worktree');
  const runGit = (args, cwd = tempWorktree) => git(args, { cwd });
  let createdTag = false;
  let pushed = false;
  try {
    runGit(
      ['worktree', 'add', '-b', branch, tempWorktree, sourceSha],
      repoRoot
    );
    writeVersions(tempWorktree, plan.version);
    runGit([
      'add',
      '--',
      'package.json',
      ...packages.map((entry) => `${entry.directory}/package.json`),
    ]);
    runGit(['commit', '--no-verify', '-m', `chore(release): ${tag}`]);
    runGit(['tag', tag]);
    createdTag = true;
    runGit([
      'push',
      '--atomic',
      'origin',
      `refs/heads/${branch}:refs/heads/${branch}`,
      `refs/tags/${tag}:refs/tags/${tag}`,
    ]);
    pushed = true;
    try {
      runGit(['push', 'origin', '--delete', `refs/heads/${branch}`], repoRoot);
    } catch (error) {
      console.warn(
        `⚠️  tag ${tag} 已推送，但远端临时分支 ${branch} 删除失败：${
          error instanceof Error ? error.message : String(error)
        }`
      );
    }
  } finally {
    try {
      runGit(['worktree', 'remove', '--force', tempWorktree], repoRoot);
    } catch {
      // worktree 可能还没创建成功，后面的清理照常跑。
    }
    try {
      runGit(['branch', '-D', branch], repoRoot);
    } catch {
      // 分支可能还没创建成功。
    }
    if (!pushed && createdTag) {
      try {
        runGit(['tag', '-d', tag], repoRoot);
      } catch {
        // 没推出去的 tag 属于本地残留，删不掉也不影响远端。
      }
    }
    rmSync(tempParent, { recursive: true, force: true });
    try {
      runGit(['worktree', 'prune'], repoRoot);
    } catch {
      // prune 只是清理元数据。
    }
  }

  console.log(
    `✅ 已推送 ${tag}，CI 会按 dist-tag ${distTag} 发布；临时分支已删除。`
  );
  const workflowUrl = releaseWorkflowUrl(repoRoot);
  if (workflowUrl !== null) console.log(`   进度：${workflowUrl}`);
}

// 只在被当 CLI 调用时执行；测试直接 import 这些纯函数。
if (
  process.argv[1] !== undefined &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  main().catch((error) => {
    console.error(
      `release failed: ${error instanceof Error ? error.message : String(error)}`
    );
    process.exitCode = 1;
  });
}
