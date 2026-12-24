#!/usr/bin/env node
/**
 * 校验 ports 的 `peerDependencies.vuact` / `peerDependencies.vuact-dom` 能被本地
 * core 版本满足。
 *
 * 为什么需要这道门禁：
 * - ports 的 peer 写成 `workspace:^`，发布时由 scripts/release/publish-package.mjs
 *   展开成 `^<core 版本>`。如果 core 版本前进到 0.4.0 而 port 里写死了
 *   `vuact: "^0.3.0"`，安装端会拿到一个「声明上不兼容」的 peer（pnpm 会 warn，
 *   npm 7+ 会尝试装第二个 vuact 实例，运行时出现两份 reactivity 状态）。
 * - 这类错误在源码里看不出来（workspace 内永远用本地链接），只有把 range 展开
 *   再和本地版本比对才能发现。
 *
 * 检查口径：把 range 按 pnpm 语义展开（`workspace:^` → `^<本地 core 版本>`），
 * 然后用 semver.satisfies(本地 core 版本, range, { includePrerelease: true })。
 * `includePrerelease` 是必须的：core 目前是 `0.3.0-alpha.0` 这种预发布版本，
 * 默认语义下它不满足 `^0.3.0`。
 *
 * 覆盖范围：ports/ 下所有**非 private** 的包；fixture-react-ui 虽然是 private，
 * 但它的 peer 同样会漂移（一旦去掉 private 就直接发布），所以也一并校验。
 */

import fs from 'node:fs';
import path from 'node:path';
import semver from 'semver';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(SCRIPT_DIR, '..');

/** peerDependencies 里要校验的 core 包。 */
const CORE_PEERS = ['vuact', 'vuact-dom'];

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));

/** 读本地 core 版本：name → version。 */
function loadCoreVersions() {
  const versions = new Map();
  for (const dir of ['vuact', 'vuact-dom']) {
    const file = path.join(REPO_ROOT, 'packages', dir, 'package.json');
    if (!fs.existsSync(file)) continue;
    const manifest = readJson(file);
    versions.set(manifest.name, manifest.version);
  }
  return versions;
}

/** `workspace:^` → `^<version>`；`workspace:*` → 精确版本；显式 range 原样返回。 */
function expandRange(range, coreVersion) {
  if (!range.startsWith('workspace:')) return range;
  const spec = range.slice('workspace:'.length);
  if (spec === '*') return coreVersion;
  if (spec === '^' || spec === '~') return `${spec}${coreVersion}`;
  return spec;
}

const coreVersions = loadCoreVersions();
const portsDir = path.join(REPO_ROOT, 'ports');
const failures = [];
const checked = [];

if (fs.existsSync(portsDir)) {
  const portDirs = fs
    .readdirSync(portsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => path.join(portsDir, entry.name))
    .filter((dir) => fs.existsSync(path.join(dir, 'package.json')));

  for (const dir of portDirs) {
    const manifest = readJson(path.join(dir, 'package.json'));
    const rel = path.relative(REPO_ROOT, dir);
    const peers = manifest.peerDependencies ?? {};
    for (const peerName of CORE_PEERS) {
      const range = peers[peerName];
      if (!range) continue;
      const coreVersion = coreVersions.get(peerName);
      if (!coreVersion) {
        failures.push(
          `${rel}: peerDependencies.${peerName} 存在，但 packages/ 下找不到 ${peerName} 的 package.json`
        );
        continue;
      }
      const expanded = expandRange(range, coreVersion);
      const ok = semver.satisfies(coreVersion, expanded, {
        includePrerelease: true,
      });
      checked.push({ rel, peerName, range, expanded, coreVersion, ok });
      if (!ok) {
        failures.push(
          `${rel}: peerDependencies.${peerName} = "${range}"（展开为 "${expanded}"）\n` +
            `    本地 ${peerName} 版本是 ${coreVersion}，不满足该范围。\n` +
            `    期望：range 覆盖 ${coreVersion}（例如 "workspace:^" 或 ">=${coreVersion}"）。`
        );
      }
    }
  }
}

if (failures.length) {
  console.error(
    '\x1b[31m[check-port-peer-ranges] peer 范围与本地 core 版本不一致：\x1b[0m'
  );
  for (const failure of failures) console.error(`  - ${failure}`);
  console.error(
    '\npeer 范围必须是「真实发布过的 core 版本」，否则消费者装到声明不兼容的 core。'
  );
  process.exit(1);
}

const summary = checked
  .map(
    (item) =>
      `  ✓ ${item.rel}: ${item.peerName} ${item.range} → ${item.expanded}（core ${item.coreVersion}）`
  )
  .join('\n');
console.log(
  `[check-port-peer-ranges] ${checked.length} 条 core peer 声明全部满足本地版本：\n${summary}`
);
