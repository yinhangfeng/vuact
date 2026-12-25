#!/usr/bin/env node
/**
 * 共享 npm 发布脚本：core（vuact / vuact-dom）与 ports（@vuact/antd / @vuact/mui）共用。
 *
 * 用法：
 *   node scripts/release/publish-package.mjs <package-dir> \
 *     --version <v> [--dist-tag <alpha|beta|rc|next|latest>] [--dry-run]
 *
 * 设计要点（每条都是踩过的坑）：
 *
 * 1. **私有包拒绝发布**：`private: true` 一律报错退出，不提供 `--force`。历史上
 *    ports 三个包都是 private，靠「没人去发」来保证，这是运气不是工程。
 * 2. **占位版本拒绝发布**：`0.0.0` 是 codegen/scaffold 的初始值，发出去会占坑且
 *    无法撤回（npm 不支持删除后同名同版本重发）。
 * 3. **`--version` 必填且必须等于 manifest 版本**：tag → 版本的映射由 workflow 定，
 *    脚本只做 fail-closed 校验，避免「tag 是 a、发的是 b」。
 * 4. **`workspace:` 必须按「目标包的版本」展开，不能一律用本包版本**。
 *    core 两包是 lockstep（版本相同）所以旧写法侥幸正确；ports 的
 *    `peerDependencies.vuact = workspace:^` 必须展开成 **vuact 自己的版本**，
 *    否则会写成 `^0.0.0` / `^<port 版本>`，消费者直接装不上。
 * 5. **只改三个依赖字段**：dependencies / peerDependencies / optionalDependencies。
 *    devDependencies 里的 workspace: 是私有包引用，不进入消费者安装关系，保持原样。
 * 6. **在临时副本里改 manifest**：绝不原地改工作区文件（CI 上改了会污染 checkout，
 *    本地 dry-run 也会把仓库弄脏）。
 * 7. **`publishConfig` 的入口字段必须自己搬**：npm publish 不认
 *    `publishConfig.exports/main`（只有 pnpm 会改写到顶层），0.3.0 就是因此在
 *    产物里留了 `./src/*.ts` 入口而 `files` 只带 dist，消费者无法解析。
 * 8. **dry-run 在打包产物层面校验 exports**：断言 exports 里每条 path 都真实出现在
 *    `npm pack --dry-run --json` 的文件清单里。源码层面「字段写对了」不代表产物里有
 *    那个文件（vuact-dom 的 `./dist/.js` 就是这么漏出去的）。
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(SCRIPT_DIR, '../..');

/** 允许的 dist-tag。`next` 给「预发布但不属于 alpha/beta/rc」的版本兜底。 */
const ALLOWED_DIST_TAGS = ['alpha', 'beta', 'rc', 'next', 'latest'];

/** 只有这三个字段会进入消费者安装关系，需要展开 workspace 协议。 */
const DEP_FIELDS = ['dependencies', 'peerDependencies', 'optionalDependencies'];

/**
 * `publishConfig` 里会被 pnpm 搬到顶层的「入口字段」。
 *
 * **npm publish 不会做这个搬运**（只认 registry / tag / access / provenance /
 * directory），所以 0.3.0 发出去的包 exports 还指着 `./src/*.ts`，而 `files`
 * 只带 `dist/`，消费者 import 直接解析失败。这里显式模拟 pnpm 的行为。
 */
const PUBLISH_CONFIG_ENTRY_FIELDS = [
  'main',
  'module',
  'types',
  'browser',
  'exports',
  'imports',
  'bin',
];

const fail = (message) => {
  console.error(`\x1b[31m[publish-package] ${message}\x1b[0m`);
  process.exit(1);
};

const info = (message) => console.log(`[publish-package] ${message}`);

// ===== 参数解析 =====

function parseArgs(argv) {
  const options = {
    packageDir: null,
    version: null,
    distTag: null,
    dryRun: false,
    // 仅供 dry-run 体检「还没 bump 的包」：0.0.0 是占位版本，正式发布会
    // 永久占坑，所以默认拦死；跑链路预览时用这个 flag 显式放弃该保护。
    allowPlaceholderVersion: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--dry-run') {
      options.dryRun = true;
    } else if (arg === '--allow-placeholder-version') {
      options.allowPlaceholderVersion = true;
    } else if (arg === '--version') {
      options.version = argv[(i += 1)];
    } else if (arg.startsWith('--version=')) {
      options.version = arg.slice('--version='.length);
    } else if (arg === '--dist-tag') {
      options.distTag = argv[(i += 1)];
    } else if (arg.startsWith('--dist-tag=')) {
      options.distTag = arg.slice('--dist-tag='.length);
    } else if (arg === '-h' || arg === '--help') {
      console.log(
        'usage: publish-package.mjs <package-dir> --version <v> [--dist-tag <tag>] [--dry-run]'
      );
      process.exit(0);
    } else if (arg.startsWith('-')) {
      fail(`未知参数：${arg}`);
    } else if (!options.packageDir) {
      options.packageDir = arg;
    } else {
      fail(`多余的位置参数：${arg}`);
    }
  }
  return options;
}

// ===== workspace 协议展开 =====

/**
 * 建立 workspace 里 name → { version, dir } 的映射。
 *
 * 直接扫 `pnpm-workspace.yaml` 会引入 yaml 依赖，这里按仓库固定布局扫描即可
 * （packages/* 与 ports/*、examples/*、根）。找不到目标包时由调用方 fail-closed。
 */
function loadWorkspaceManifests() {
  const roots = [
    REPO_ROOT,
    ...['packages', 'ports', 'examples'].map((dir) =>
      path.join(REPO_ROOT, dir)
    ),
  ];
  const manifests = new Map();
  for (const root of roots) {
    const isGlobParent = path.basename(root) !== 'vuact' && root !== REPO_ROOT;
    const entries = isGlobParent
      ? fs
          .readdirSync(root, { withFileTypes: true })
          .filter((entry) => entry.isDirectory())
          .map((entry) => path.join(root, entry.name))
      : [root];
    for (const dir of entries) {
      const file = path.join(dir, 'package.json');
      if (!fs.existsSync(file)) continue;
      try {
        const manifest = JSON.parse(fs.readFileSync(file, 'utf8'));
        if (manifest.name) {
          manifests.set(manifest.name, { version: manifest.version, dir });
        }
      } catch {
        // 非包目录或坏 JSON：跳过，不因为一个无关目录阻断发布。
      }
    }
  }
  return manifests;
}

/**
 * 按 pnpm 语义展开单个 `workspace:` range。
 *
 * - `workspace:*`   → 精确版本
 * - `workspace:^`   → `^<version>`
 * - `workspace:~`   → `~<version>`
 * - `workspace:^1.2.3`（显式 range）→ 原样保留该 range
 */
function expandWorkspaceRange(range, targetVersion) {
  const spec = range.slice('workspace:'.length);
  if (spec === '*') return targetVersion;
  if (spec === '^' || spec === '~') return `${spec}${targetVersion}`;
  return spec;
}

/**
 * 把 manifest 三个依赖字段里的 workspace: 协议展开，返回 { manifest, notes }。
 * `notes` 用于 dry-run 输出「谁被展开成了什么」，方便 review。
 */
function expandWorkspaceProtocol(manifest, workspaceManifests) {
  const notes = [];
  const pending = [];
  for (const field of DEP_FIELDS) {
    const deps = manifest[field];
    if (!deps) continue;
    for (const [name, range] of Object.entries(deps)) {
      if (typeof range !== 'string' || !range.startsWith('workspace:'))
        continue;
      const target = workspaceManifests.get(name);
      if (!target) {
        // 记下来统一报错：一次性把缺失的都列出来，比一个个撞墙快。
        pending.push(`${field}.${name}（找不到包 ${name} 的 package.json）`);
        continue;
      }
      const expanded = expandWorkspaceRange(range, target.version);
      deps[name] = expanded;
      notes.push({ field, name, from: range, to: expanded });
    }
  }
  if (pending.length) {
    fail(
      `无法展开 workspace 协议：\n  - ${pending.join('\n  - ')}\n` +
        '请确认这些包在 packages/ 或 ports/ 下存在且 package.json 可读。'
    );
  }
  return { manifest, notes };
}

/** 展开后仍残留 workspace: 一律报错（防止手写漏改）。 */
function assertNoWorkspaceLeft(manifest, dir) {
  for (const field of DEP_FIELDS) {
    for (const [name, range] of Object.entries(manifest[field] ?? {})) {
      if (typeof range === 'string' && range.startsWith('workspace:')) {
        fail(`${dir}: ${field}.${name} 展开后仍是 workspace 协议（${range}）`);
      }
    }
  }
}

/**
 * 把 `publishConfig` 的入口字段搬到顶层，模拟 `pnpm publish` 的改写。
 * 返回被覆盖的字段名，便于日志与测试断言。
 */
export function applyPublishConfig(manifest) {
  const publishConfig = manifest.publishConfig;
  if (!publishConfig) return [];
  const applied = [];
  for (const field of PUBLISH_CONFIG_ENTRY_FIELDS) {
    if (publishConfig[field] === undefined) continue;
    manifest[field] = publishConfig[field];
    applied.push(field);
  }
  return applied;
}

// ===== exports 校验 =====

/** 递归收集 exports 里所有以 `./` 开头的路径（含嵌套 conditions / 数组）。 */
function collectExportPaths(exportsField) {
  const out = [];
  const walk = (node) => {
    if (typeof node === 'string') {
      if (node.startsWith('./')) out.push(node);
      return;
    }
    if (Array.isArray(node)) {
      node.forEach(walk);
      return;
    }
    if (node && typeof node === 'object') {
      Object.values(node).forEach(walk);
    }
  };
  walk(exportsField);
  return [...new Set(out)];
}

// ===== 打包 =====

/** 复制包目录到临时目录（排除 node_modules 与 .git，其余原样，含 dist 产物）。 */
function copyToTemp(packageDir) {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'vuact-publish-'));
  const target = path.join(tmpRoot, 'package');
  fs.cpSync(packageDir, target, {
    recursive: true,
    filter: (src) => {
      const base = path.basename(src);
      return base !== 'node_modules' && base !== '.git';
    },
  });
  return target;
}

/** `npm pack --dry-run --json` → { files: [{path, size}], entryCount, size }。 */
function npmPackDryRun(dir) {
  const raw = execFileSync('npm', ['pack', '--dry-run', '--json'], {
    cwd: dir,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  // npm 偶尔在 JSON 前打印警告，取第一个 '[' 起的内容。
  const start = raw.indexOf('[');
  const parsed = JSON.parse(raw.slice(start));
  const entry = parsed[0];
  return {
    files: (entry.files ?? []).map((file) => ({
      path: file.path,
      size: file.size,
    })),
    entryCount: entry.entryCount,
    size: entry.size,
    filename: entry.filename,
  };
}

const formatBytes = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
};

/**
 * 检查入口 d.ts 里的相对 re-export 是否都有对应声明文件。
 *
 * 只看 `dist/index.d.ts`（或 publishConfig.types 指向的入口）这一层：它决定
 * `import { X } from '<pkg>'` 能不能解析；深层链条由 L4 的完整性扫描兜。
 */
function collectDanglingReexports(packageDir) {
  const candidates = ['dist/index.d.ts', 'index.d.ts'];
  const entryRel = candidates.find((rel) =>
    fs.existsSync(path.join(packageDir, rel))
  );
  if (!entryRel) return { entry: '(无入口 d.ts)', total: 0, missing: [] };
  const source = fs.readFileSync(path.join(packageDir, entryRel), 'utf8');
  // 相对导入是相对入口文件所在目录解析的（dist/index.d.ts → dist/components/x）。
  const entryDir = path.dirname(entryRel);
  const specifiers = [
    ...new Set(
      [...source.matchAll(/from\s+['"](\.[^'"]+)['"]/g)].map(
        (match) => match[1]
      )
    ),
  ];
  const missing = [];
  for (const specifier of specifiers) {
    const rel = specifier.replace(/^\.\//, '');
    const fileCandidates = [
      path.join(entryDir, `${rel}.d.ts`),
      path.join(entryDir, rel, 'index.d.ts'),
      // 已带 .js 扩展名时（node16 写法）对应 d.ts
      path.join(entryDir, rel.replace(/\.js$/, '.d.ts')),
    ];
    const found = fileCandidates.some((candidate) =>
      fs.existsSync(path.join(packageDir, candidate))
    );
    if (!found) missing.push({ specifier, expected: fileCandidates[0] });
  }
  return { entry: entryRel, total: specifiers.length, missing };
}

// ===== 主流程 =====

function main() {
  const options = parseArgs(process.argv.slice(2));

  if (!options.packageDir) fail('缺少 <package-dir> 参数');
  if (!options.version)
    fail('缺少 --version（发布必须显式声明版本，避免 tag 与产物不一致）');

  const packageDir = path.resolve(options.packageDir);
  const manifestPath = path.join(packageDir, 'package.json');
  if (!fs.existsSync(manifestPath)) fail(`${packageDir} 下没有 package.json`);

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const { name, version } = manifest;

  // --- 校验 1：私有包拒绝 ---
  if (manifest.private === true) {
    fail(
      `${name} 的 package.json 是 "private": true —— npm 会以 EPRIVATE 拒绝发布。\n` +
        '如果这个包确实要发布，请先去掉 private 字段（本脚本不提供 --force 绕过）。'
    );
  }

  // --- 校验 2：占位版本与版本一致性 ---
  if (version === '0.0.0') {
    if (!(options.dryRun && options.allowPlaceholderVersion)) {
      fail(
        `${name} 的 version 仍是占位值 0.0.0（scaffold/codegen 初始值）。\n` +
          '请先 bump 到真实版本再发布：npm 不允许同名同版本重发，占位版本发出去会永久占坑。\n' +
          '（仅本地预览链路时可加 --allow-placeholder-version 配合 --dry-run 跳过此检查。）'
      );
    }
    console.warn(
      `\x1b[33m[publish-package] 警告：${name} 的 version 是占位值 0.0.0，本次仅 dry-run 预览，绝不能用于真实发布。\x1b[0m`
    );
  }
  if (options.allowPlaceholderVersion && !options.dryRun) {
    fail('--allow-placeholder-version 只能配合 --dry-run 使用');
  }
  if (version !== options.version) {
    fail(
      `${name} 的 package.json version 是 ${version}，与 --version ${options.version} 不一致。\n` +
        '拒绝发布：tag/输入版本必须与产物版本严格相等（fail-closed）。'
    );
  }

  // --- 校验 3：dist-tag ---
  if (options.dryRun && !options.distTag) {
    // dry-run 允许省略 dist-tag，方便本地体检。
    options.distTag = null;
  } else {
    if (!options.distTag) fail('缺少 --dist-tag（alpha|beta|rc|next|latest）');
    if (!ALLOWED_DIST_TAGS.includes(options.distTag)) {
      fail(
        `非法 --dist-tag: ${options.distTag}。只允许：${ALLOWED_DIST_TAGS.join(' | ')}`
      );
    }
  }

  // --- 展开 workspace 协议（在临时副本上做） ---
  const workspaceManifests = loadWorkspaceManifests();
  const tempDir = copyToTemp(packageDir);
  const tempManifestPath = path.join(tempDir, 'package.json');
  const tempManifest = JSON.parse(fs.readFileSync(tempManifestPath, 'utf8'));
  const { notes } = expandWorkspaceProtocol(tempManifest, workspaceManifests);
  assertNoWorkspaceLeft(tempManifest, name);
  const appliedEntryFields = applyPublishConfig(tempManifest);
  fs.writeFileSync(
    tempManifestPath,
    `${JSON.stringify(tempManifest, null, 2)}\n`
  );

  const cleanup = () =>
    fs.rmSync(path.dirname(tempDir), { recursive: true, force: true });

  info(
    `${name}@${version}${options.distTag ? ` (dist-tag: ${options.distTag})` : ''}`
  );
  info(`临时副本：${tempDir}`);
  if (notes.length) {
    info('workspace 协议展开：');
    for (const note of notes) {
      console.log(`  - ${note.field}.${note.name}: ${note.from} → ${note.to}`);
    }
  } else {
    info('workspace 协议展开：无需展开（三个依赖字段里没有 workspace:）');
  }
  if (appliedEntryFields.length) {
    info(
      `publishConfig 入口字段已搬到顶层（npm 不会自动搬）：${appliedEntryFields.join(', ')}`
    );
  } else {
    info(
      'publishConfig 入口字段：无需搬运（没有 publishConfig 或未声明入口字段）'
    );
  }

  const packed = npmPackDryRun(tempDir);

  if (options.dryRun) {
    console.log('\n===== provenance 相关 manifest 字段 =====');
    console.log(`name: ${tempManifest.name}@${tempManifest.version}`);
    console.log(`license: ${tempManifest.license ?? '(缺失)'}`);
    const repository = tempManifest.repository;
    const repositoryUrl =
      typeof repository === 'string' ? repository : repository?.url;
    console.log(`repository.url: ${repositoryUrl || '(缺失 ⚠)'}`);
    if (repository && typeof repository === 'object' && repository.directory) {
      console.log(`repository.directory: ${repository.directory}`);
    }

    console.log('\n===== 展开后的依赖字段 =====');
    for (const field of DEP_FIELDS) {
      const deps = tempManifest[field];
      console.log(`${field}:`);
      if (!deps || !Object.keys(deps).length) {
        console.log('  (空)');
        continue;
      }
      for (const [depName, range] of Object.entries(deps)) {
        console.log(`  ${depName}: ${range}`);
      }
    }

    console.log('\n===== 打包产物文件清单 =====');
    console.log(
      `entryCount=${packed.entryCount}  totalSize=${formatBytes(packed.size)}  tarball=${packed.filename}`
    );
    for (const file of packed.files) {
      console.log(`  ${formatBytes(file.size).padStart(10)}  ${file.path}`);
    }

    // exports 每条 path 必须在打包产物里真实存在 —— 这是「字段写对」与「文件真的在」
    // 的分界线，vuact-dom 的 ./dist/.js 就是只验字段漏掉的。
    //
    // 注意：npm 发布时用 `publishConfig.exports` **覆盖**顶层 `exports`（core 两包
    // 就是这么做的：workspace 内吃 `./src/*.ts`，发出去的包指向 `./dist/*.js`）。
    // 因此这里必须按 npm 的实际解析顺序取值，否则会把「源码入口」当成发布入口误报。
    const effectiveExports =
      tempManifest.publishConfig?.exports ?? tempManifest.exports;
    const effectiveMain = tempManifest.publishConfig?.main ?? tempManifest.main;
    const effectiveModule =
      tempManifest.publishConfig?.module ?? tempManifest.module;
    const effectiveTypes =
      tempManifest.publishConfig?.types ?? tempManifest.types;

    const packedPaths = new Set(packed.files.map((file) => file.path));
    const exportPaths = collectExportPaths(effectiveExports);
    const requiredPaths = [
      ...exportPaths,
      effectiveMain,
      effectiveModule,
      effectiveTypes,
    ].filter((value) => typeof value === 'string' && value.startsWith('./'));

    const missing = [...new Set(requiredPaths)]
      .map((value) => value.replace(/^\.\//, ''))
      .filter((value) => !packedPaths.has(value));

    console.log('\n===== exports / main / types 产物校验 =====');
    if (missing.length) {
      cleanup();
      fail(
        `以下路径在 exports/main/types 里被引用，但打包产物中不存在：\n` +
          missing.map((value) => `  - ${value}`).join('\n') +
          '\n这正是「字段写了、文件没进包」的经典错误，拒绝发布。'
      );
    }
    console.log(
      `✓ 全部 ${new Set(requiredPaths).size} 条路径都能在产物里找到（exports ${exportPaths.length} 条）`
    );

    // 第二层：入口 d.ts 内部的相对 re-export 是否都在产物里。
    // 这一层是最容易被漏掉的：exports 只有 `./dist/index.d.ts` 一条，但 index.d.ts
    // 里 `export { X } from './components/x'` 可能指向根本没生成的文件
    // （vite-plugin-dts 遇到 TS2883 会跳过该文件），消费者 `import { X }` 时
    // 类型解析直接失败，而外层校验完全看不出来。
    const danglingReexports = collectDanglingReexports(tempDir);
    console.log('\n===== 入口 d.ts 内部 re-export 校验 =====');
    if (danglingReexports.missing.length) {
      cleanup();
      fail(
        `${danglingReexports.entry} 里引用了产物中不存在的声明文件：\n` +
          danglingReexports.missing
            .map((item) => `  - ${item.specifier}（期望 ${item.expected}）`)
            .join('\n') +
          `\n共 ${danglingReexports.total} 条 re-export 中缺 ${danglingReexports.missing.length} 条。\n` +
          '消费者 import 这些导出时类型解析必失败，拒绝发布。'
      );
    }
    if (danglingReexports.total) {
      console.log(
        `✓ ${danglingReexports.entry} 的 ${danglingReexports.total} 条 re-export 全部有对应声明文件`
      );
    }
    cleanup();
    info('dry-run 结束，未执行 npm publish。');
    return;
  }

  // --- 非 dry-run：已发布则跳过 ---
  const alreadyPublished = (() => {
    try {
      execFileSync('npm', ['view', `${name}@${version}`, 'version'], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
      });
      return true;
    } catch {
      return false;
    }
  })();

  if (alreadyPublished) {
    cleanup();
    info(`${name}@${version} already published; skipping.`);
    return;
  }

  info(`publishing ${name}@${version} with dist-tag ${options.distTag}`);
  try {
    execFileSync(
      'npm',
      [
        'publish',
        '--tag',
        options.distTag,
        '--access',
        'public',
        '--provenance',
      ],
      { cwd: tempDir, stdio: 'inherit' }
    );
  } finally {
    cleanup();
  }
  info(`✓ published ${name}@${version}`);
}

/** 直接执行时才跑 CLI；测试 import 时不应触发发布流程。 */
const invokedDirectly =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (invokedDirectly) main();
