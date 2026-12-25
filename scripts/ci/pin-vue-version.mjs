#!/usr/bin/env node
/**
 * 切换仓库的 Vue 家族版本线；同时给依赖更新流水线导出解析 / 构造 overrides 的工具。
 *
 * 分支模型：主干（next）跟「当前 Vue 最新稳定版」，其它版本线由
 * .github/workflows/vue-lines.yml 从 next 切出 `ci/vue-<version>` 分支，
 * 每次重建并 force push；分支上跑 `check` + 上游套件。本脚本是那条流水线
 * 与本地调试共用的「改 overrides」入口。
 *
 * 为什么是「改写 overrides + 重装」而不是「同装多份、按需 alias」：Vue 内部
 * 全走裸说明符互相引用（vue → @vue/runtime-dom → @vue/runtime-core →
 * @vue/reactivity / @vue/shared），并以自己的实例做 identity 判断
 * （instanceof、全局 devtools hook、effect 归属）。同装多份再按运行时 alias
 * 拼一个「混血」依赖图，很容易出现两份 reactivity 同时生效的假绿/假红。
 * 因此版本线只在安装层切换：一份 lockfile 对应一条线。
 *
 * 用法（本地等价于 `pnpm vue:use <line>`）：
 *   node scripts/ci/pin-vue-version.mjs 3.5          # 具名：当前最新稳定 3.5
 *   node scripts/ci/pin-vue-version.mjs 3.5.13       # 具体版本（peer 下限）
 *   node scripts/ci/pin-vue-version.mjs 3.6          # 具名：3.6 预览线
 *   node scripts/ci/pin-vue-version.mjs 3.6-latest   # 向 npm 解析最新 3.6.x
 *   node scripts/ci/pin-vue-version.mjs 3.5-latest   # 向 npm 解析最新 3.5.x
 *   node scripts/ci/pin-vue-version.mjs --list       # 看当前版本与可用版本线
 *
 * runtime-dom 必须配同版本的 vuact fork（`@vuact/runtime-dom@<vue>-vuact.N`），
 * 因为 vuact 需要 fork 额外导出的 rendererOptions；脚本从 npm 上解析该版本
 * 实际存在的最高 `-vuact.N`，解析不到就报错，而不是悄悄退回官方包。
 *
 * 除 CLI 外的函数都是导出的：`scripts/ci/dep-tracks.mjs` 用同一份
 * `buildVueOverrides` / `readOverrides` 算依赖更新流水线的目标状态，
 * 避免「版本线怎么写 overrides」出现第二份实现。
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import semver from 'semver';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const WORKSPACE_FILE = join(ROOT, 'pnpm-workspace.yaml');

/** 具名版本线，值是 Vue 的版本号；默认线是 3.5 最新 */
export const LINES = {
  3.5: '3.5.48',
  '3.5.13': '3.5.13',
  3.6: '3.6.0-rc.20',
};
export const DEFAULT_LINE = '3.5';

/** 需要与 Vue 版本同步改写的 overrides 项 */
export const VUE_KEYS = ['vue', '@vue/reactivity', '@vue/server-renderer'];
export const RUNTIME_DOM_KEY = '@vue/runtime-dom';
export const RUNTIME_DOM_PEER_KEY = '@vue/runtime-vapor>@vue/runtime-dom:peer';
export const VUE_OVERRIDE_KEYS = [
  ...VUE_KEYS,
  RUNTIME_DOM_KEY,
  RUNTIME_DOM_PEER_KEY,
];

function escape(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** overrides 里存的是 `npm:@vuact/runtime-dom@<fork>` */
export function runtimeDomAlias(fork) {
  return `npm:@vuact/runtime-dom@${fork}`;
}

/** 一条 Vue 版本线要写进 overrides 的全部键值 */
export function buildVueOverrides(version, fork) {
  return {
    ...Object.fromEntries(VUE_KEYS.map((key) => [key, version])),
    [RUNTIME_DOM_KEY]: runtimeDomAlias(fork),
    [RUNTIME_DOM_PEER_KEY]: fork,
  };
}

export function describe(version, fork) {
  // overrides 里存的是 `npm:@vuact/runtime-dom@<fork>`，展示时去掉 npm: 前缀
  const alias = String(fork).replace(/^npm:@vuact\/runtime-dom@/, '');
  return `vue ${version} + @vuact/runtime-dom@${alias}`;
}

export function readOverrides(source, keys = VUE_OVERRIDE_KEYS) {
  const result = {};
  for (const key of keys) {
    const match = source.match(
      new RegExp(`^\\s*'?${escape(key)}'?:\\s*(.+)$`, 'm')
    );
    result[key] = match
      ? match[1].trim().replace(/^['"]|['"]$/g, '')
      : undefined;
  }
  return result;
}

export function npmVersions(pkg) {
  let output;
  try {
    output = execFileSync('npm', ['view', pkg, 'versions', '--json'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
  } catch (error) {
    throw new Error(
      `npm view ${pkg} versions 失败：${String(error.stderr || error.message).trim()}`
    );
  }
  const value = JSON.parse(output.trim() || '[]');
  return Array.isArray(value) ? value : [value];
}

/**
 * 在给定版本里找最新的一个。
 *
 * 用 semver 排序而不是按「数字段」比较：3.6.0-rc.20 与 3.6.0-beta.17 的
 * 前三位一样，只有 semver 知道 rc 更新、也知道 3.6.0 正式版比 rc 新。
 */
export function latestMatching(versions, predicate, what) {
  const matched = versions
    .filter((version) => semver.valid(version) && predicate(version))
    .sort(semver.rcompare);
  if (!matched.length) {
    throw new Error(`npm 上找不到 ${what} 的 vue 版本`);
  }
  return matched[0];
}

/** 找该 Vue 版本可用的最高 `-vuact.N` fork */
export function resolveRuntimeDomFork(
  version,
  getVersions = () => npmVersions('@vuact/runtime-dom')
) {
  const prefix = `${version}-vuact.`;
  const candidates = getVersions().filter((item) => item.startsWith(prefix));
  if (!candidates.length) {
    throw new Error(
      `@vuact/runtime-dom 没有 ${version} 对应的 fork。` +
        '先按 docs/vuact-port.md 的 fork 发布流程补一个，再切这条线'
    );
  }
  const patchOf = (item) => Number(item.slice(prefix.length)) || 0;
  return candidates.sort((a, b) => patchOf(a) - patchOf(b)).at(-1);
}

export function resolveTarget(raw, getVueVersions = () => npmVersions('vue')) {
  const arg = raw.trim();
  // `3.6-latest` / `latest-3.6`：向 npm 解析该 minor 的最新版本（含 RC 这类预发布）
  const latest = arg.match(/^(?:latest-)?(\d+\.\d+)(?:-latest)?$/);
  if (latest) {
    const minor = latest[1];
    return latestMatching(
      getVueVersions(),
      (version) => version.startsWith(`${minor}.`),
      `${minor}.x`
    );
  }
  if (arg in LINES) {
    return LINES[arg];
  }
  if (/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(arg)) {
    return arg;
  }
  throw new Error(
    `无法识别的版本线 "${raw}"。可用：${Object.keys(LINES).join(' / ')} / ` +
      '3.5-latest / 3.6-latest / 具体版本号'
  );
}

function listLines() {
  const current = readOverrides(readFileSync(WORKSPACE_FILE, 'utf8'));
  console.log(
    '当前 overrides：',
    describe(current.vue, current[RUNTIME_DOM_KEY])
  );
  console.log('\n具名版本线：');
  for (const [name, version] of Object.entries(LINES)) {
    console.log(
      `  ${name}${name === DEFAULT_LINE ? '（默认）' : ''} → vue ${version}`
    );
  }
  console.log('\n也可以直接给具体版本号（如 3.6.0-rc.20、3.5.47）；');
  console.log('`3.5-latest` 会在切换时向 npm 解析最新 3.5.x。');
}

export function main(argv = process.argv.slice(2)) {
  if (!argv.length || argv[0] === '--help' || argv[0] === '-h') {
    console.error(
      'usage: node scripts/ci/pin-vue-version.mjs <line|version|3.5-latest|--list>'
    );
    process.exit(argv.length ? 0 : 2);
  }
  if (argv[0] === '--list' || argv[0] === '--print') {
    listLines();
    process.exit(0);
  }

  let version;
  let fork;
  try {
    version = resolveTarget(argv[0]);
    fork = resolveRuntimeDomFork(version);
  } catch (error) {
    console.error(`[pin-vue-version] ${error.message}`);
    process.exit(2);
  }

  const next = buildVueOverrides(version, fork);

  let source = readFileSync(WORKSPACE_FILE, 'utf8');
  const current = readOverrides(source);
  if (Object.entries(next).every(([key, value]) => current[key] === value)) {
    console.log(
      `[pin-vue-version] 已经是 ${describe(version, fork)}，无需改写`
    );
    process.exit(0);
  }

  for (const [key, value] of Object.entries(next)) {
    const pattern = new RegExp(`^(\\s*'?${escape(key)}'?:\\s*).*$`, 'm');
    if (!pattern.test(source)) {
      console.error(
        `[pin-vue-version] pnpm-workspace.yaml 里找不到 overrides 项 "${key}"，` +
          '说明默认版本线的写法变了，请同步本脚本与 docs/vue-reactivity-internals.md'
      );
      process.exit(1);
    }
    source = source.replace(pattern, `$1${value}`);
  }

  writeFileSync(WORKSPACE_FILE, source);
  console.log(`[pin-vue-version] 已切到 ${describe(version, fork)}`);
  if (argv.includes('--install')) {
    execFileSync('pnpm', ['install', '--no-frozen-lockfile'], {
      cwd: ROOT,
      stdio: 'inherit',
    });
  } else {
    console.log('[pin-vue-version] 记得跑 pnpm install --no-frozen-lockfile');
  }
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  main();
}
