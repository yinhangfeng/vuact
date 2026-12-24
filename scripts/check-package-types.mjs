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

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));

function discoverPorts() {
  const portsDir = path.join(REPO_ROOT, 'ports');
  if (!fs.existsSync(portsDir)) return [];

  return fs
    .readdirSync(portsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => path.join(portsDir, entry.name))
    .filter((dir) => fs.existsSync(path.join(dir, 'package.json')))
    .map((dir) => ({
      dir,
      rel: path.relative(REPO_ROOT, dir),
      manifest: readJson(path.join(dir, 'package.json')),
    }))
    .filter((port) => port.manifest.private !== true);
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

const ports = discoverPorts();
if (ports.length === 0) {
  console.log('[check-package-types] 没有可发布的 port，跳过。');
  process.exit(0);
}

const failures = [];
const summary = [];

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
    '\n这些问题的共同点是「源码 / workspace 内看不出来，只有消费者视角才暴露」，' +
      '例如 d.ts 相对导入缺 .js、dist 混进 tests、manifest 缺 license。'
  );
  process.exit(1);
}

console.log(
  `[check-package-types] ${ports.length} 个可发布 port 全部通过：\n${summary.join('\n')}`
);
