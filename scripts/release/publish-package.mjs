#!/usr/bin/env node
/**
 * 共享 pnpm 发布脚本：core（vuact / vuact-dom）与 ports（@vuact/antd / @vuact/mui）共用。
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
 * 4. **发布只走 `pnpm publish`**：`workspace:` 协议展开、`publishConfig` 入口字段
 *    （main/exports/types…）改写、`files` 过滤，都是 pnpm 的原生行为。
 *    这里曾经是 `npm publish` + 两层手写兼容层（复制到临时目录、手动展开
 *    `workspace:`、手动搬 `publishConfig.exports`），而 0.3.0 正是兼容层漏搬
 *    publishConfig 发出去的坏包（入口指向 `./src/*.ts`，`files` 只有 dist）。
 *    兼容层已全部删除：不要再退回去用 npm publish，也不要在脚本里重写 manifest。
 * 5. **校验对象是 `pnpm pack` 出来的真实 tarball**：读 `--json` 输出里的
 *    manifest 与文件清单，断言 exports/main/module/types/bin 的每条路径都出现在
 *    产物里。源码 manifest 只代表意图，产物才是消费者拿到的东西。
 * 6. **入口 d.ts 的 re-export 也要在产物里**：exports 只有 `dist/index.d.ts`
 *    一条，但里面 `export { X } from './components/x'` 可能指向没生成的声明文件
 *    （vite-plugin-dts 遇到 TS2883 会跳过），消费者 import 时类型解析直接失败。
 * 7. **发布的就是校验过的那个 tarball**：`pnpm publish <tarball>`，不二次打包，
 *    保证「校验的产物 == 发布的产物」。
 * 8. **dry-run 不碰 registry**：只打包 + 校验 + 打印 manifest / 依赖 / 文件清单。
 * 9. **非 dry-run 先查版本是否已存在**：`pnpm view <name>@<version>`，已发布则跳过，
 *    让 release workflow 重跑保持幂等。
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

/** 只有这三个字段会进入消费者安装关系；devDependencies 不参与产物解析。 */
const DEP_FIELDS = ['dependencies', 'peerDependencies', 'optionalDependencies'];

/** 校验失败：main 里统一转成红字退出，测试里可以直接断言。 */
export class PublishError extends Error {}

const assert = (condition, message) => {
  if (!condition) throw new PublishError(message);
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
      assert(false, `未知参数：${arg}`);
    } else if (!options.packageDir) {
      options.packageDir = arg;
    } else {
      assert(false, `多余的位置参数：${arg}`);
    }
  }
  return options;
}

// ===== 产物校验（纯函数，便于单测） =====

/** 递归收集 exports 里所有以 `./` 开头的路径（含嵌套 conditions / 数组）。 */
export function collectExportPaths(exportsField) {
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

/** `bin` 既可以是字符串也可以是 name → path 的对象。 */
function collectBinPaths(binField) {
  if (typeof binField === 'string') return [binField];
  if (binField && typeof binField === 'object') {
    return Object.values(binField).filter((value) => typeof value === 'string');
  }
  return [];
}

/**
 * 从（打包产物里的）manifest 收集必须存在于 tarball 里的路径。
 * 返回的路径都去掉 `./` 前缀，与 `pnpm pack --json` 的文件清单同构。
 */
export function collectRequiredPaths(manifest) {
  const exportPaths = collectExportPaths(manifest.exports);
  const entryPaths = [
    manifest.main,
    manifest.module,
    manifest.types,
    ...collectBinPaths(manifest.bin),
  ].filter((value) => typeof value === 'string');
  const required = [...new Set([...exportPaths, ...entryPaths])]
    .filter((value) => value.startsWith('./'))
    .map((value) => value.replace(/^\.\//, ''));
  return { exportPaths, required };
}

/** 依赖字段里不许残留 `workspace:` —— 残留说明 pnpm 没展开，发出去消费者装不上。 */
export function assertNoWorkspaceLeft(manifest, label = '') {
  const offenders = [];
  for (const field of DEP_FIELDS) {
    for (const [name, range] of Object.entries(manifest[field] ?? {})) {
      if (typeof range === 'string' && range.startsWith('workspace:')) {
        offenders.push(`${field}.${name} = ${range}`);
      }
    }
  }
  if (offenders.length) {
    throw new PublishError(
      `${label ? `${label}: ` : ''}打包产物里仍有未展开的 workspace 协议：\n` +
        offenders.map((item) => `  - ${item}`).join('\n') +
        '\n这说明 pnpm 没有改写依赖字段，发布出去会装不上，拒绝发布。'
    );
  }
}

/**
 * 入口 d.ts 里的相对 re-export 是否都落在产物文件清单里。
 *
 * 只解析入口这一层：它决定 `import { X } from '<pkg>'` 能不能解析；深层链条由
 * 各包自己的类型测试覆盖。
 */
export function findDanglingReexports({ entryRel, source, files }) {
  const fileSet = files instanceof Set ? files : new Set(files);
  const entryDir = path.posix.dirname(entryRel);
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
    const candidates = [
      `${entryDir}/${rel}.d.ts`,
      `${entryDir}/${rel}/index.d.ts`,
      // 已带 .js 扩展名时（node16 写法）对应 d.ts
      `${entryDir}/${rel.replace(/\.js$/, '.d.ts')}`,
    ].map((candidate) => candidate.replace(/^\.\//, ''));
    if (!candidates.some((candidate) => fileSet.has(candidate))) {
      missing.push({ specifier, expected: candidates[0] });
    }
  }
  return { entry: entryRel, total: specifiers.length, missing };
}

// ===== 打包 =====

/**
 * `pnpm pack --json`：
 * - stdout 是单个 JSON（filename / size / files[] / manifest）
 * - manifest 是**产物里的** manifest：publishConfig 已合并、workspace: 已展开
 */
function packPackage(packageDir) {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'vuact-publish-'));
  const raw = execFileSync(
    'pnpm',
    ['pack', '--pack-destination', tmpRoot, '--json'],
    {
      cwd: packageDir,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    }
  );
  // pack 的生命周期脚本可能先往 stdout 打日志，从第一个 '{' 起才是 JSON。
  const start = raw.indexOf('{');
  assert(start >= 0, `pnpm pack --json 没有返回 JSON：\n${raw.slice(0, 500)}`);
  const packed = JSON.parse(raw.slice(start));
  return {
    tmpRoot,
    tarball: packed.filename,
    size: packed.size,
    manifest: packed.manifest,
    files: (packed.files ?? []).map((file) =>
      typeof file === 'string' ? file : file.path
    ),
  };
}

/** 从 tarball 里读一个文件的内容（用于入口 d.ts）。 */
function readTarballFile(tarball, relPath) {
  return execFileSync('tar', ['-xzOf', tarball, `package/${relPath}`], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

const formatBytes = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
};

/** 已发布判断：`pnpm view <name>@<version> version`，查不到即未发布。 */
function isPublished(name, version) {
  try {
    execFileSync('pnpm', ['view', `${name}@${version}`, 'version'], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    return true;
  } catch {
    return false;
  }
}

// ===== 主流程 =====

function main() {
  const options = parseArgs(process.argv.slice(2));

  assert(options.packageDir, '缺少 <package-dir> 参数');
  assert(
    options.version,
    '缺少 --version（发布必须显式声明版本，避免 tag 与产物不一致）'
  );

  const packageDir = path.resolve(options.packageDir);
  const manifestPath = path.join(packageDir, 'package.json');
  assert(fs.existsSync(manifestPath), `${packageDir} 下没有 package.json`);

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const { name, version } = manifest;

  // --- 校验 1：私有包拒绝 ---
  if (manifest.private === true) {
    throw new PublishError(
      `${name} 的 package.json 是 "private": true —— 发不出去。\n` +
        '如果这个包确实要发布，请先去掉 private 字段（本脚本不提供 --force 绕过）。'
    );
  }

  // --- 校验 2：占位版本与版本一致性 ---
  if (version === '0.0.0') {
    assert(
      options.dryRun && options.allowPlaceholderVersion,
      `${name} 的 version 仍是占位值 0.0.0（scaffold/codegen 初始值）。\n` +
        '请先 bump 到真实版本再发布：npm 不允许同名同版本重发，占位版本发出去会永久占坑。\n' +
        '（仅本地预览链路时可加 --allow-placeholder-version 配合 --dry-run 跳过此检查。）'
    );
    console.warn(
      `\x1b[33m[publish-package] 警告：${name} 的 version 是占位值 0.0.0，本次仅 dry-run 预览，绝不能用于真实发布。\x1b[0m`
    );
  }
  assert(
    !options.allowPlaceholderVersion || options.dryRun,
    '--allow-placeholder-version 只能配合 --dry-run 使用'
  );
  assert(
    version === options.version,
    `${name} 的 package.json version 是 ${version}，与 --version ${options.version} 不一致。\n` +
      '拒绝发布：tag/输入版本必须与产物版本严格相等（fail-closed）。'
  );

  // --- 校验 3：dist-tag ---
  if (options.dryRun && !options.distTag) {
    // dry-run 允许省略 dist-tag，方便本地体检。
    options.distTag = null;
  } else {
    assert(options.distTag, '缺少 --dist-tag（alpha|beta|rc|next|latest）');
    assert(
      ALLOWED_DIST_TAGS.includes(options.distTag),
      `非法 --dist-tag: ${options.distTag}。只允许：${ALLOWED_DIST_TAGS.join(' | ')}`
    );
  }

  info(
    `${name}@${version}${options.distTag ? ` (dist-tag: ${options.distTag})` : ''}`
  );

  // --- 打包：workspace 展开 / publishConfig 改写 / files 过滤全部交给 pnpm ---
  const packed = packPackage(packageDir);

  try {
    const packedManifest = packed.manifest;
    assert(
      packedManifest?.name === name && packedManifest?.version === version,
      `打包产物 manifest 与源码不一致：期望 ${name}@${version}，实际 ${packedManifest?.name}@${packedManifest?.version}`
    );

    info(`tarball：${packed.tarball}（${formatBytes(packed.size)}）`);

    // --- 校验 4：依赖字段里不能残留 workspace: ---
    assertNoWorkspaceLeft(packedManifest, name);

    // --- 校验 5：exports / main / module / types / bin 的路径必须真的在产物里 ---
    const files = new Set(packed.files);
    const { exportPaths, required } = collectRequiredPaths(packedManifest);
    const missing = required.filter((value) => !files.has(value));

    if (missing.length) {
      throw new PublishError(
        `以下路径在 exports/main/types 里被引用，但打包产物中不存在：\n` +
          missing.map((value) => `  - ${value}`).join('\n') +
          '\n这正是「字段写了、文件没进包」的经典错误，拒绝发布。'
      );
    }
    info(
      `✓ exports/main/types 的 ${required.length} 条路径全部在产物里（exports ${exportPaths.length} 条）`
    );

    // --- 校验 6：入口 d.ts 的相对 re-export 必须在产物里 ---
    const entryRel = [
      packedManifest.types?.replace(/^\.\//, ''),
      'dist/index.d.ts',
      'index.d.ts',
    ].find((candidate) => candidate && files.has(candidate));

    if (entryRel) {
      const source = readTarballFile(packed.tarball, entryRel);
      const dangling = findDanglingReexports({ entryRel, source, files });
      if (dangling.missing.length) {
        throw new PublishError(
          `${entryRel} 里引用了产物中不存在的声明文件：\n` +
            dangling.missing
              .map((item) => `  - ${item.specifier}（期望 ${item.expected}）`)
              .join('\n') +
            `\n共 ${dangling.total} 条 re-export 中缺 ${dangling.missing.length} 条。\n` +
            '消费者 import 这些导出时类型解析必失败，拒绝发布。'
        );
      }
      if (dangling.total) {
        info(
          `✓ ${entryRel} 的 ${dangling.total} 条 re-export 全部有对应声明文件`
        );
      }
    } else {
      info('（无入口 d.ts，跳过 re-export 校验）');
    }

    if (options.dryRun) {
      console.log('\n===== provenance 相关 manifest 字段 =====');
      console.log(`name: ${packedManifest.name}@${packedManifest.version}`);
      console.log(`license: ${packedManifest.license ?? '(缺失)'}`);
      const repository = packedManifest.repository;
      const repositoryUrl =
        typeof repository === 'string' ? repository : repository?.url;
      console.log(`repository.url: ${repositoryUrl || '(缺失 ⚠)'}`);
      if (
        repository &&
        typeof repository === 'object' &&
        repository.directory
      ) {
        console.log(`repository.directory: ${repository.directory}`);
      }

      console.log('\n===== 产物里的依赖字段（workspace 已由 pnpm 展开）=====');
      for (const field of DEP_FIELDS) {
        const deps = packedManifest[field];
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
        `entryCount=${packed.files.length}  totalSize=${formatBytes(packed.size)}  tarball=${path.basename(packed.tarball)}`
      );
      for (const file of [...packed.files].sort()) {
        console.log(`  ${file}`);
      }

      info('dry-run 结束，未执行 pnpm publish。');
      return;
    }

    // --- 非 dry-run：已发布则跳过 ---
    if (isPublished(name, version)) {
      info(`${name}@${version} already published; skipping.`);
      return;
    }

    info(`publishing ${name}@${version} with dist-tag ${options.distTag}`);
    execFileSync(
      'pnpm',
      [
        'publish',
        packed.tarball,
        '--tag',
        options.distTag,
        '--access',
        'public',
        '--provenance',
        // CI 在 tag 上是 detached HEAD，且工作区可能有构建产物；发布内容以
        // 校验过的 tarball 为准，git 状态检查没有意义。
        '--no-git-checks',
      ],
      { cwd: packageDir, stdio: 'inherit' }
    );
    info(`✓ published ${name}@${version}`);
  } finally {
    fs.rmSync(packed.tmpRoot, { recursive: true, force: true });
  }
}

/** 直接执行时才跑 CLI；测试 import 时不应触发发布流程。 */
const invokedDirectly =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (invokedDirectly) {
  try {
    main();
  } catch (error) {
    if (error instanceof PublishError) {
      console.error(`\x1b[31m[publish-package] ${error.message}\x1b[0m`);
      process.exit(1);
    }
    throw error;
  }
}
