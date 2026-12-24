#!/usr/bin/env node
/**
 * 把 pnpm-workspace.yaml 里的 Vue 家族 overrides 切到指定版本线。
 *
 * 为什么需要：仓库只保留一套 overrides（默认 Vue 3.6 线），而 vuact 依赖的
 * ReactiveEffect 调度钩子与 flags 位在 3.5 → 3.6 之间变过（详见
 * docs/vue-reactivity-internals.md）。CI 用这个脚本切换后跑同一份 test:vuact，
 * 保证两条路径都有人验。
 *
 * 用法：
 *   node scripts/ci/pin-vue-version.mjs 3.5   # 切到 3.5 线
 *   node scripts/ci/pin-vue-version.mjs 3.6   # 仓库默认，no-op
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const WORKSPACE_FILE = join(ROOT, 'pnpm-workspace.yaml');

/** 每条版本线要写入的 overrides：key 必须与 pnpm-workspace.yaml 里完全一致 */
const LINES = {
  // 3.5 线走 peer 声明的下限（3.5.13）：下限能被 CI 覆盖，才算真的「支持 3.5」；
  // runtime-dom 用同版本的 vuact fork
  3.5: {
    vue: '3.5.13',
    '@vue/reactivity': '3.5.13',
    '@vue/server-renderer': '3.5.13',
    '@vue/runtime-dom': 'npm:@vuact/runtime-dom@3.5.13-vuact.2',
    '@vue/runtime-vapor>@vue/runtime-dom:peer': '3.5.13-vuact.2',
  },
  // 3.6 线就是仓库里已经写死的那套，不需要改写
  3.6: null,
};

const target = process.argv[2];
if (!target || !(target in LINES)) {
  console.error(
    `usage: node scripts/ci/pin-vue-version.mjs <${Object.keys(LINES).join('|')}>`
  );
  process.exit(2);
}

const overrides = LINES[target];
if (!overrides) {
  console.log(`[pin-vue-version] ${target} 是仓库默认版本线，无需改写`);
  process.exit(0);
}

let source = readFileSync(WORKSPACE_FILE, 'utf8');
const escape = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

for (const [key, version] of Object.entries(overrides)) {
  const pattern = new RegExp(`^(\\s*'?${escape(key)}'?:\\s*).*$`, 'm');
  if (!pattern.test(source)) {
    console.error(
      `[pin-vue-version] pnpm-workspace.yaml 里找不到 overrides 项 "${key}"，` +
        '说明默认版本线的写法变了，请同步本脚本与 docs/vue-reactivity-internals.md'
    );
    process.exit(1);
  }
  source = source.replace(pattern, `$1${version}`);
}

writeFileSync(WORKSPACE_FILE, source);
console.log(
  `[pin-vue-version] 已切到 Vue ${target} 线：`,
  Object.entries(overrides)
    .map(([key, version]) => `${key}=${version}`)
    .join(', ')
);
