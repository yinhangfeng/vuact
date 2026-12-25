/**
 * 依赖更新流水线跟踪的「线」：解析目标版本、算出要改的 overrides / devDeps。
 *
 * 这里只有 `createNpmRegistry` 会碰网络，其余都是纯计算，方便单测注入假数据。
 * 提交、push、PR、门禁都在 scripts/ci/update-deps.mjs 里。
 *
 * 两条线：
 *   vue    vue 家族（vue / @vue/reactivity / @vue/server-renderer）
 *          + 同版本的 @vuact/runtime-dom fork
 *   react  react 家族（react / react-dom / @types/react / @types/react-dom）
 *          + 配套的 react-reconciler / @types/react-reconciler / scheduler
 *
 * 统一口径：
 *   - 目标版本 = max(npm 的 latest, npm 的 rc)：稳定版和 RC 都跟，谁新跟谁；
 *   - 只改「装哪一份」（pnpm overrides / 根 devDependencies），
 *     发布用的 dependencies / peerDependencies 一个字不动。
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import semver from 'semver';
import {
  RUNTIME_DOM_KEY,
  RUNTIME_DOM_PEER_KEY,
  VUE_KEYS,
  buildVueOverrides,
  readOverrides,
} from './pin-vue-version.mjs';

export const TRACKS = ['vue', 'react'];

/** 每条线固定一个分支：每次运行 force push，PR 跟着分支走，不会攒出一堆废分支 */
export const TRACK_BRANCH = { vue: 'deps/vue', react: 'deps/react' };
export const TRACK_TITLE = { vue: 'Vue', react: 'React' };

/** PR 标题里带目标版本：目标版本变了就是「另一件事」，要换一个 PR */
export function prTitle(track, version) {
  return `chore(deps): ${TRACK_TITLE[track]} → ${version}`;
}

/**
 * 同内容重跑短路：内容与上一轮完全一致、上一轮红在门禁上时，这一轮不用再跑。
 * 纯判断，方便单测；调用方负责取 tree / 标签 / 失败评论。
 *
 * @param {{
 *   dryRun?: boolean,
 *   force?: boolean,
 *   previousTree?: string | null,
 *   headTree?: string | null,
 *   hasRed?: boolean,
 *   lastFailureIsGate?: boolean,
 * }} [options]
 */
export function shouldSkipRerun({
  dryRun = false,
  force = false,
  previousTree = null,
  headTree = null,
  hasRed = false,
  lastFailureIsGate = false,
} = {}) {
  return Boolean(
    !dryRun &&
    !force &&
    previousTree &&
    headTree &&
    previousTree === headTree &&
    hasRed &&
    lastFailureIsGate
  );
}

/** 从旧 PR 标题反解目标版本；解析不出来时返回 null（当作同版本，不换 PR） */
export function prTargetVersion(title) {
  const match = /→\s*(\S+)\s*$/.exec(title ?? '');
  return match ? match[1] : null;
}

export const WORKSPACE_FILE = 'pnpm-workspace.yaml';
export const MANIFEST_FILE = 'package.json';

/** 两条线共同打理的 overrides 键（不在这里的键永远不动） */
export const MANAGED_OVERRIDES = [
  ...VUE_KEYS,
  RUNTIME_DOM_KEY,
  RUNTIME_DOM_PEER_KEY,
  'react',
  'react-dom',
  '@types/react',
  '@types/react-dom',
];

/** 两条线共同打理的根 devDependencies 键 */
export const MANAGED_DEV_DEPS = [
  '@types/react',
  'react-reconciler',
  '@types/react-reconciler',
  'scheduler',
];

const NPM_TIMEOUT = 120_000;

/**
 * npm 上的版本信息，带进程内缓存。
 *
 * 只发三个请求形态：dist-tags、versions、某个版本的某个字段。
 * 不用 `npm view <pkg> --json` 拉整包，那个体积大且字段会随 npm 版本变。
 */
export function createNpmRegistry(exec = execFileSync) {
  const cache = new Map();
  const view = (args) => {
    const key = args.join(' ');
    if (cache.has(key)) {
      return cache.get(key);
    }
    let output;
    try {
      output = exec('npm', ['view', ...args, '--json'], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
        timeout: NPM_TIMEOUT,
        maxBuffer: 32 * 1024 * 1024,
      });
    } catch (error) {
      throw new Error(
        `npm view ${args.join(' ')} 失败：${String(
          error.stderr || error.message
        ).trim()}`
      );
    }
    const text = String(output).trim();
    const value = text ? JSON.parse(text) : null;
    cache.set(key, value);
    return value;
  };

  return {
    distTags: (pkg) => view([pkg, 'dist-tags']) ?? {},
    versions: (pkg) => {
      const value = view([pkg, 'versions']);
      if (Array.isArray(value)) {
        return value;
      }
      return value ? [value] : [];
    },
    field: (pkg, version, name) => view([`${pkg}@${version}`, name]),
  };
}

/** 最新版本；默认只看正式版，`prerelease: true` 时把 RC / beta 也算进来 */
export function newest(versions, { prerelease = false } = {}) {
  const pool = versions.filter(
    (version) =>
      semver.valid(version) && (prerelease || !semver.prerelease(version))
  );
  return pool.sort(semver.rcompare)[0] ?? null;
}

/**
 * 目标版本：latest 与 rc 里取新的那个。
 *
 * 例：vue 的 latest=3.5.48、rc=3.6.0-rc.20 → 3.6.0-rc.20；
 *     3.6.0 正式版发布后 latest=3.6.0 → 3.6.0（semver 认为正式版比 rc 新）。
 */
export function chooseTarget(distTags) {
  const target = newest([distTags.latest, distTags.rc].filter(Boolean), {
    prerelease: true,
  });
  if (!target) {
    throw new Error('npm 上没有拿到 latest / rc 版本');
  }
  return target;
}

/** 该 Vue 版本可用的最高 `-vuact.N` fork；没有就返回 null（计划会被标成 blocked） */
export function resolveVueFork(versions, vueVersion) {
  const prefix = `${vueVersion}-vuact.`;
  const forks = versions.filter((version) => version.startsWith(prefix));
  if (!forks.length) {
    return null;
  }
  const patchOf = (version) => Number(version.slice(prefix.length)) || 0;
  return forks.sort((a, b) => patchOf(a) - patchOf(b)).at(-1);
}

export function planVue(registry) {
  const target = chooseTarget(registry.distTags('vue'));
  const fork = resolveVueFork(registry.versions('@vuact/runtime-dom'), target);
  return {
    track: 'vue',
    version: target,
    detail: fork ? `@vuact/runtime-dom@${fork}` : null,
    overrides: fork ? buildVueOverrides(target, fork) : null,
    devDeps: {},
    block: fork
      ? null
      : `npm 上还没有 @vuact/runtime-dom@${target}-vuact.N 的 fork`,
  };
}

/** @types/* 跟 react 的 major 走：react 19 → @types/react 19.x */
export function newestForMajor(versions, target) {
  const major = semver.major(target);
  return newest(
    versions.filter(
      (version) =>
        semver.valid(version) &&
        !semver.prerelease(version) &&
        semver.major(version) === major
    )
  );
}

function newestSatisfying(versions, range) {
  return newest(
    versions.filter((version) =>
      semver.satisfies(version, range, { includePrerelease: true })
    )
  );
}

/**
 * react-reconciler 没有「和 React 几」的官方映射表，但它自己声明了
 * peerDependencies.react；从高到低找第一个接受目标 React 的版本，
 * 比维护一张手写映射表可靠。
 */
export function pickReconciler(registry, reactVersion) {
  const stable = registry
    .versions('react-reconciler')
    .filter((version) => semver.valid(version) && !semver.prerelease(version))
    .sort(semver.rcompare);
  for (const version of stable.slice(0, 12)) {
    const range = registry.field(
      'react-reconciler',
      version,
      'peerDependencies'
    )?.react;
    if (
      range &&
      semver.satisfies(reactVersion, range, { includePrerelease: true })
    ) {
      return version;
    }
  }
  return null;
}

/**
 * @types/react-reconciler 的版本号比 reconciler 少一位（0.34.x 对应 0.34），
 * 取 minor 不超过 reconciler 的最高版本。
 */
export function pickTypesReconciler(versions, reconcilerVersion) {
  const major = semver.major(reconcilerVersion);
  const minor = semver.minor(reconcilerVersion);
  return newest(
    versions.filter(
      (version) =>
        semver.valid(version) &&
        !semver.prerelease(version) &&
        semver.major(version) === major &&
        semver.minor(version) <= minor
    )
  );
}

/**
 * 指定大版本里的目标版本（latest 与 rc 取新），给 18/19 双线门禁钉版本用。
 * 和 `chooseTarget` 同一套语义，只是把候选池限制在 `major` 里。
 */
export function chooseMajorTarget(registry, major) {
  const pool = registry
    .versions('react')
    .filter(
      (version) => semver.valid(version) && semver.major(version) === major
    );
  const target = newest(pool, { prerelease: true });
  if (!target) {
    throw new Error(`npm 上没有 react ${major}.x`);
  }
  return target;
}

export function planReact(registry, { major } = {}) {
  const target = major
    ? chooseMajorTarget(registry, Number(major))
    : chooseTarget(registry.distTags('react'));
  const typesReact = newestForMajor(registry.versions('@types/react'), target);
  const typesReactDom = newestForMajor(
    registry.versions('@types/react-dom'),
    target
  );
  const schedulerRange = registry.field(
    'react-dom',
    target,
    'dependencies'
  )?.scheduler;
  const scheduler = schedulerRange
    ? newestSatisfying(registry.versions('scheduler'), schedulerRange)
    : null;
  const reconciler = pickReconciler(registry, target);
  const typesReconciler = reconciler
    ? pickTypesReconciler(
        registry.versions('@types/react-reconciler'),
        reconciler
      )
    : null;

  const missing = [
    !typesReact && '@types/react',
    !typesReactDom && '@types/react-dom',
    !scheduler && 'scheduler',
    !reconciler && 'react-reconciler',
    !typesReconciler && '@types/react-reconciler',
  ].filter(Boolean);

  return {
    track: 'react',
    version: target,
    detail: [
      reconciler && `react-reconciler@${reconciler}`,
      scheduler && `scheduler@${scheduler}`,
    ]
      .filter(Boolean)
      .join('、'),
    overrides: {
      react: target,
      'react-dom': target,
      '@types/react': typesReact,
      '@types/react-dom': typesReactDom,
    },
    devDeps: {
      '@types/react': typesReact ? `^${typesReact}` : null,
      'react-reconciler': reconciler,
      '@types/react-reconciler': typesReconciler,
      scheduler,
    },
    block: missing.length
      ? `npm 上没有与 react ${target} 配套的 ${missing.join(' / ')}`
      : null,
  };
}

/** 当前仓库里这些键的值（原样，可能是 `^18.0.0` 这种范围） */
export function readCurrent(root) {
  const workspace = readFileSync(join(root, WORKSPACE_FILE), 'utf8');
  const manifest = JSON.parse(readFileSync(join(root, MANIFEST_FILE), 'utf8'));
  const overrides = readOverrides(workspace, MANAGED_OVERRIDES);
  return {
    overrides: Object.fromEntries(
      MANAGED_OVERRIDES.map((key) => [key, overrides[key] ?? null])
    ),
    devDeps: Object.fromEntries(
      MANAGED_DEV_DEPS.map((key) => [
        key,
        manifest.devDependencies?.[key] ?? null,
      ])
    ),
  };
}

function diffPlan(plan, current) {
  const changes = [];
  if (plan.block) {
    return changes;
  }
  for (const [key, to] of Object.entries(plan.overrides ?? {})) {
    if (!to) {
      continue;
    }
    const from = current.overrides[key] ?? null;
    if (from !== to) {
      changes.push({ file: WORKSPACE_FILE, key, from, to });
    }
  }
  for (const [key, to] of Object.entries(plan.devDeps ?? {})) {
    if (!to) {
      continue;
    }
    const from = current.devDeps[key] ?? null;
    if (from !== to) {
      changes.push({ file: MANIFEST_FILE, key, from, to });
    }
  }
  return changes;
}

export function planTrack(track, registry, current, options = {}) {
  const plan =
    track === 'vue' ? planVue(registry) : planReact(registry, options);
  const changes = diffPlan(plan, current);
  const status = plan.block
    ? 'blocked'
    : changes.length
      ? 'update'
      : 'up-to-date';
  return { ...plan, changes, status, current };
}

function escape(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** 只改 `key: value` 这一行，其它行（含注释、缩进、引号）原样保留 */
export function setOverrideValue(source, key, value) {
  const pattern = new RegExp(`^(\\s*'?${escape(key)}'?:\\s*).*$`, 'm');
  if (!pattern.test(source)) {
    throw new Error(`${WORKSPACE_FILE} 里找不到 overrides 项 "${key}"`);
  }
  return source.replace(pattern, `$1${value}`);
}

/** 只改 `"key": "value"` 这一行，避免整份 package.json 重新序列化 */
export function setDevDepValue(source, key, value) {
  const pattern = new RegExp(`^(\\s*"${escape(key)}":\\s*)"[^"]*"`, 'm');
  if (!pattern.test(source)) {
    throw new Error(`${MANIFEST_FILE} 的 devDependencies 里找不到 "${key}"`);
  }
  return source.replace(pattern, `$1"${value}"`);
}

/** 把计划写进工作区；返回被改到的文件（不负责装依赖 / 提交） */
export function writePlan(root, plan) {
  const files = new Map();
  for (const change of plan.changes) {
    if (!files.has(change.file)) {
      files.set(change.file, readFileSync(join(root, change.file), 'utf8'));
    }
    const source = files.get(change.file);
    files.set(
      change.file,
      change.file === MANIFEST_FILE
        ? setDevDepValue(source, change.key, change.to)
        : setOverrideValue(source, change.key, change.to)
    );
  }
  for (const [file, source] of files) {
    writeFileSync(join(root, file), source);
  }
  return [...files.keys()];
}

export function describeChange(change) {
  return `${change.file} ${change.key}: ${change.from ?? '∅'} → ${change.to}`;
}
