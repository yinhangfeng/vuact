#!/usr/bin/env node
/**
 * 校验可发布的 port 包在「消费者视角」是否健康。
 *
 * 三道检查，全部围绕**打包产物**而不是源码：
 *
 * 1. `publint`：manifest 与产物是否自洽（exports 指向、files 覆盖、缺 license 字段等）。
 * 2. `attw --pack`：TypeScript 在 node10 / node16-from-CJS / node16-from-ESM / bundler
 *    四种解析模式下能不能真的解析到类型。`node16 (from ESM)` 是最容易翻车的一档：
 *    `type: module` 下 `.d.ts` 里的相对说明符必须带 `.js`，否则报
 *    「Internal resolution error」——源码侧（bundler resolution）完全看不出来。
 * 3. dist 污染检查：库构建不应该把 `tests/`、`stories/`、`.storybook/`、
 *    `.vuact-port/`、`public/` 拷进 dist（`ports/mui` 曾经因为 publicDir 和
 *    vite-plugin-dts 扫 tsconfig include，pack 出 1089 个文件）。
 *
 * 为什么不在发布门禁里：发布门禁只跑 `pnpm check` + 目标包 build（见
 * docs/vuact-port.md「发布门禁：明确不含 L3」）。这个脚本挂在 `pnpm test:ports`
 * 上，属于「合并前 / 本地」的体检，先于发版把类型产物问题挡掉。
 *
 * `cjs-resolves-to-esm` 规则被忽略：ports 是 ESM-only（exports 只有 `import` 条件），
 * CJS 消费者必须 dynamic import —— 这是已知设计，不是缺陷。
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(SCRIPT_DIR, '..');

/** dist 里绝不该出现的目录（相对 dist 根）。 */
const FORBIDDEN_DIST_ENTRIES = [
  'tests',
  'stories',
  '.storybook',
  '.vuact-port',
  'static',
  'vite.config.d.ts',
  'vitest.config.d.ts',
  'playwright.config.d.ts',
];

const ATTW_IGNORED_RULES = ['cjs-resolves-to-esm'];

/**
 * provenance 校验的硬前提：registry 会拿 OIDC 声明里的仓库 URL 和 manifest 的
 * `repository.url` 做比对，不一致（或为空）就直接 422 拒绝发布。
 * 见 https://docs.npmjs.com/generating-provenance-statements
 */
const EXPECTED_REPOSITORY_URL = 'https://github.com/yinhangfeng/vuact';

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));

/** 把 `git+https://…/vuact.git`、`git@github.com:…`、`git://…` 归一成 https 形式。 */
function normalizeRepositoryUrl(raw) {
  if (!raw) return '';
  let url = String(raw)
    .trim()
    .replace(/^git\+/, '')
    .replace(/^git:\/\//, 'https://')
    .replace(/\/+$/, '')
    .replace(/\.git$/, '');

  const scpLike = /^(?:ssh:\/\/)?git@github\.com[:/](.+)$/.exec(url);
  if (scpLike) return `https://github.com/${scpLike[1]}`;
  return url;
}

/** `packages/*` 与 `ports/*` 下所有非 private 的包（都要能真的发出去）。 */
function discoverPublishablePackages() {
  const packages = [];
  for (const group of ['packages', 'ports']) {
    const groupDir = path.join(REPO_ROOT, group);
    if (!fs.existsSync(groupDir)) continue;
    for (const entry of fs.readdirSync(groupDir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const dir = path.join(groupDir, entry.name);
      const manifestPath = path.join(dir, 'package.json');
      if (!fs.existsSync(manifestPath)) continue;
      const manifest = readJson(manifestPath);
      if (manifest.private === true) continue;
      packages.push({
        group,
        dir,
        rel: path.relative(REPO_ROOT, dir).replace(/\\/g, '/'),
        manifest,
      });
    }
  }
  return packages;
}

/**
 * `repository` 元数据断言。缺失时不是「不整洁」，而是发布必然 E422 ——
 * 这道检查是唯一能在推送 tag 之前发现它的地方（publint / attw / dry-run 都不查）。
 */
function checkRepositoryMetadata(packages) {
  const problems = [];
  for (const pkg of packages) {
    const label = `${pkg.manifest.name}（${pkg.rel}）`;
    const repository = pkg.manifest.repository;
    const url = typeof repository === 'string' ? repository : repository?.url;

    if (!url) {
      problems.push(
        `${label}: 缺少 repository.url。npm provenance 会比对 OIDC 仓库与 ` +
          `manifest.repository.url，缺失/为空时 registry 直接以 422 E422 拒绝发布` +
          `（错误原文：Failed to validate repository information: package.json: "repository.url" is ""）。` +
          `应为 "${EXPECTED_REPOSITORY_URL}"，见 npm provenance 文档。`
      );
      continue;
    }

    const normalized = normalizeRepositoryUrl(url);
    if (normalized !== EXPECTED_REPOSITORY_URL) {
      problems.push(
        `${label}: repository.url = "${url}"，归一化后是 "${normalized}"，` +
          `与 provenance 期望的 "${EXPECTED_REPOSITORY_URL}" 不一致 —— ` +
          `registry 会以 422 E422 拒绝（expected to match … from provenance）。`
      );
    }

    if (pkg.group === 'ports') {
      const directory =
        typeof repository === 'string' ? undefined : repository.directory;
      if (!directory) {
        problems.push(
          `${label}: 端口包必须带 repository.directory（应为 "${pkg.rel}"），` +
            `否则 npm 页面与源码链接会指到仓库根，也拿不到 monorepo 目录提示。`
        );
      } else if (
        directory.replace(/\\/g, '/').replace(/^\.\//, '') !== pkg.rel
      ) {
        problems.push(
          `${label}: repository.directory = "${directory}"，应为 "${pkg.rel}"。`
        );
      }
    }
  }
  return problems;
}

function discoverPorts() {
  return discoverPublishablePackages()
    .filter((pkg) => pkg.group === 'ports')
    .map((pkg) => ({
      dir: pkg.dir,
      rel: pkg.rel,
      manifest: pkg.manifest,
    }));
}

function run(label, command, args, options = {}) {
  try {
    const output = execFileSync(command, args, {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      ...options,
    });
    return { ok: true, output };
  } catch (error) {
    const output = `${error.stdout ?? ''}${error.stderr ?? ''}`;
    return {
      ok: false,
      output: output.trim() || error.message,
      label,
    };
  }
}

function checkDistClean(port) {
  const distDir = path.join(port.dir, 'dist');
  if (!fs.existsSync(distDir)) {
    return [`${port.rel}: dist 不存在（先构建目标包）`];
  }

  const problems = [];
  for (const entry of FORBIDDEN_DIST_ENTRIES) {
    if (fs.existsSync(path.join(distDir, entry))) {
      problems.push(`${port.rel}: dist 里出现了不该发布的 ${entry}`);
    }
  }
  for (const required of ['index.js', 'index.d.ts']) {
    if (!fs.existsSync(path.join(distDir, required))) {
      problems.push(`${port.rel}: dist 缺少 ${required}`);
    }
  }
  return problems;
}

const publishable = discoverPublishablePackages();
const ports = discoverPorts();
const failures = checkRepositoryMetadata(publishable);
const summary = [];

if (publishable.length > 0) {
  summary.push(
    `  ✓ repository 元数据：${publishable.map((pkg) => pkg.manifest.name).join(', ')}`
  );
}

if (ports.length === 0) {
  console.log('[check-package-types] 没有可发布的 port，跳过产物检查。');
}

for (const port of ports) {
  const label = `${port.manifest.name}（${port.rel}）`;

  const build = run(`build ${label}`, 'pnpm', [
    '--silent',
    '--filter',
    port.manifest.name,
    'build',
  ]);
  if (!build.ok) {
    failures.push(`${label}: build 失败\n${build.output}`);
    continue;
  }

  const distProblems = checkDistClean(port);
  if (distProblems.length) failures.push(...distProblems);

  const publint = run(`publint ${label}`, 'pnpm', [
    '--silent',
    'exec',
    'publint',
    port.rel,
  ]);
  if (!publint.ok) {
    failures.push(`${label}: publint 报错\n${publint.output}`);
  }

  const attwArgs = [
    '--silent',
    'exec',
    'attw',
    '--pack',
    port.rel,
    '--ignore-rules',
    ...ATTW_IGNORED_RULES,
  ];
  const attw = run(`attw ${label}`, 'pnpm', attwArgs);
  if (!attw.ok) {
    failures.push(`${label}: attw 报错\n${attw.output}`);
  }

  summary.push(
    `  ✓ ${label}：publint ${publint.ok ? 'clean' : 'FAIL'}，attw ${attw.ok ? 'clean' : 'FAIL'}，dist ${distProblems.length === 0 ? 'clean' : 'FAIL'}`
  );
}

if (failures.length) {
  console.error('\x1b[31m[check-package-types] 发布形态检查未通过：\x1b[0m');
  for (const failure of failures) console.error(`  - ${failure}`);
  console.error(
    '\n这些问题的共同点是「源码 / workspace 内看不出来，只有消费者 / registry 视角才暴露」，' +
      '例如 d.ts 相对导入缺 .js、dist 混进 tests、manifest 缺 license、' +
      'repository.url 与 provenance 期望不一致（后者会 422 拒绝发布）。'
  );
  process.exit(1);
}

console.log(
  `[check-package-types] ${publishable.length} 个可发布包、${ports.length} 个 port 产物全部通过：\n${summary.join('\n')}`
);
