import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { runL4 } from './l4.js';

async function writeL4PortFixture({
  root,
  packageExports,
  manifestEntries,
  readme,
  knownDiffs = [],
  sourcePackage = '@vuact-fixture/react-ui',
}) {
  await mkdir(join(root, 'src'), { recursive: true });
  await mkdir(join(root, '.vuact-port'), { recursive: true });
  await writeFile(
    join(root, 'package.json'),
    JSON.stringify({
      name: '@vuact/test-port',
      exports: packageExports,
    })
  );
  await writeFile(join(root, 'README.md'), readme);
  await writeFile(
    join(root, '.vuact-port/export-manifest.json'),
    JSON.stringify({
      sourcePackage,
      sourceVersion: '0.0.0',
      entries: manifestEntries,
    })
  );
  await writeFile(
    join(root, '.vuact-port/meta.json'),
    JSON.stringify({ components: [], reexports: [], needsManualReview: [] })
  );
  await writeFile(
    join(root, '.vuact-port/known-diffs.json'),
    JSON.stringify(knownDiffs)
  );

  for (const entry of manifestEntries) {
    if (entry.kind === 'asset' || entry.kind.startsWith('unsupported')) {
      continue;
    }
    const relativePath =
      entry.targetPath === '.'
        ? 'index.ts'
        : `${entry.targetPath.replace(/^\.\//, '')}.ts`;
    const filePath = join(root, 'src', relativePath);
    await mkdir(join(filePath, '..'), { recursive: true });
    await writeFile(filePath, 'export {};\n');
  }
}

test('L4 允许无 exports 源包通过传统发布布局解释 manifest 入口', async () => {
  const root = await mkdtemp(join(tmpdir(), 'vuact-l4-source-layout-'));
  try {
    const sourceRoot = join(root, 'node_modules/@fixture/layout-ui');
    await mkdir(join(sourceRoot, 'es/button'), { recursive: true });
    await mkdir(join(sourceRoot, 'lib/button'), { recursive: true });
    await mkdir(join(sourceRoot, 'locale'), { recursive: true });
    await mkdir(join(sourceRoot, 'dist'), { recursive: true });
    await writeFile(
      join(sourceRoot, 'package.json'),
      JSON.stringify({
        name: '@fixture/layout-ui',
        version: '1.0.0',
        main: 'lib/index.js',
        module: 'es/index.js',
        typings: 'es/index.d.ts',
        files: ['es', 'lib', 'locale', 'dist'],
      })
    );
    await writeFile(join(sourceRoot, 'es/index.js'), 'export {};\n');
    await writeFile(join(sourceRoot, 'es/index.d.ts'), 'export {};\n');
    await writeFile(join(sourceRoot, 'es/button/index.js'), 'export {};\n');
    await writeFile(join(sourceRoot, 'lib/index.js'), 'module.exports = {};\n');
    await writeFile(
      join(sourceRoot, 'lib/button/index.js'),
      'module.exports = {};\n'
    );
    await writeFile(
      join(sourceRoot, 'locale/zh_CN.js'),
      'export default {};\n'
    );
    await writeFile(join(sourceRoot, 'dist/reset.css'), 'body {}\n');

    await writeL4PortFixture({
      root,
      sourcePackage: '@fixture/layout-ui',
      packageExports: {
        '.': { types: './dist/index.d.ts', import: './dist/index.js' },
      },
      manifestEntries: [
        {
          sourcePath: '.',
          targetPath: '.',
          kind: 'mixed',
          exports: [],
          source: [{ kind: 'fallback-entry' }],
        },
        {
          sourcePath: './es/button',
          targetPath: './es/button',
          kind: 'unsupported-temporary',
          reason: 'deep import 暂不支持',
          source: [{ kind: 'source-layout', viaPattern: './es/*' }],
          unsupported: {
            kind: 'temporary',
            reason: 'deep import 暂不支持',
            since: '0.0.0',
            issue: 'TODO(source-layout)',
          },
        },
        {
          sourcePath: './lib/button',
          targetPath: './lib/button',
          kind: 'unsupported-temporary',
          reason: 'deep import 暂不支持',
          source: [{ kind: 'source-layout', viaPattern: './lib/*' }],
          unsupported: {
            kind: 'temporary',
            reason: 'deep import 暂不支持',
            since: '0.0.0',
            issue: 'TODO(source-layout)',
          },
        },
        {
          sourcePath: './locale/zh_CN',
          targetPath: './locale/zh_CN',
          kind: 'unsupported-temporary',
          reason: 'locale 入口暂不支持',
          source: [{ kind: 'source-layout', viaPattern: './locale/*' }],
          unsupported: {
            kind: 'temporary',
            reason: 'locale 入口暂不支持',
            since: '0.0.0',
            issue: 'TODO(source-layout)',
          },
        },
        {
          sourcePath: './dist/reset.css',
          targetPath: './dist/reset.css',
          kind: 'asset',
          reason: '样式入口',
          source: [{ kind: 'source-layout', viaPattern: './dist/*' }],
        },
      ],
      readme:
        '# test\n\n./es/*\n./lib/*\n./locale/*\n./dist/*\ndeep import 暂不支持\nlocale 入口暂不支持\n',
    });

    await expect(
      runL4({ portRoot: root, mode: 'beta' })
    ).resolves.toMatchObject({
      passed: true,
    });
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('L4 对仅有 manual-hint 的额外 manifest 入口提示缺少可信来源', async () => {
  const root = await mkdtemp(join(tmpdir(), 'vuact-l4-manual-hint-only-'));
  try {
    await writeL4PortFixture({
      root,
      packageExports: {
        '.': { types: './dist/index.d.ts', import: './dist/index.js' },
      },
      manifestEntries: [
        {
          sourcePath: '.',
          targetPath: '.',
          kind: 'mixed',
          exports: [],
        },
        {
          sourcePath: './manual-only',
          targetPath: './manual-only',
          kind: 'unsupported-temporary',
          reason: '人工补充入口',
          source: [{ kind: 'manual-hint' }],
          unsupported: {
            kind: 'temporary',
            reason: '人工补充入口',
            since: '0.0.0',
            issue: 'TODO(manual-only)',
          },
        },
      ],
      readme: '# test\n\n./manual-only\n人工补充入口\n',
    });

    await expect(runL4({ portRoot: root, mode: 'beta' })).rejects.toThrow(
      /缺少可信来源/
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('L4 在 beta 模式允许 temporary 项但仍输出覆盖率报告', async () => {
  const root = await mkdtemp(join(tmpdir(), 'vuact-l4-beta-'));
  try {
    await writeL4PortFixture({
      root,
      packageExports: {
        '.': { types: './dist/index.d.ts', import: './dist/index.js' },
        './sub': { types: './dist/sub.d.ts', import: './dist/sub.js' },
        './icons/close': {
          types: './dist/icons/close.d.ts',
          import: './dist/icons/close.js',
        },
      },
      manifestEntries: [
        {
          sourcePath: '.',
          targetPath: '.',
          kind: 'mixed',
          exports: [],
        },
        {
          sourcePath: './sub',
          targetPath: './sub',
          kind: 'reexport',
          exports: [],
        },
        {
          sourcePath: './icons/close',
          targetPath: './icons/close',
          kind: 'reexport',
          exports: [],
        },
        {
          sourcePath: './style.css',
          targetPath: './style.css',
          kind: 'asset',
          reason: '样式入口',
        },
        {
          sourcePath: './unsupported',
          targetPath: './unsupported',
          kind: 'unsupported-temporary',
          reason: '等待后续支持',
          unsupported: {
            kind: 'temporary',
            reason: '等待后续支持',
            since: '0.0.0',
            issue: 'TODO(test)',
          },
        },
      ],
      readme: '# test\n\n./unsupported\n等待后续支持\n影响说明\n',
      knownDiffs: [
        {
          scope: 'Button',
          kind: 'temporary',
          reason: '存在已知差异',
          impact: '影响说明',
          since: '0.0.0',
          issue: 'TODO(test)',
        },
      ],
    });

    await expect(
      runL4({ portRoot: root, mode: 'beta' })
    ).resolves.toMatchObject({
      passed: true,
    });
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('L4 在 ga 模式阻塞 temporary 项和 manifest 外额外导出', async () => {
  const root = await mkdtemp(join(tmpdir(), 'vuact-l4-ga-'));
  try {
    await writeL4PortFixture({
      root,
      packageExports: {
        '.': { types: './dist/index.d.ts', import: './dist/index.js' },
        './sub': { types: './dist/sub.d.ts', import: './dist/sub.js' },
        './icons/close': {
          types: './dist/icons/close.d.ts',
          import: './dist/icons/close.js',
        },
        './extra': { types: './dist/extra.d.ts', import: './dist/extra.js' },
      },
      manifestEntries: [
        {
          sourcePath: '.',
          targetPath: '.',
          kind: 'mixed',
          exports: [],
        },
        {
          sourcePath: './sub',
          targetPath: './sub',
          kind: 'reexport',
          exports: [],
        },
        {
          sourcePath: './icons/close',
          targetPath: './icons/close',
          kind: 'reexport',
          exports: [],
        },
        {
          sourcePath: './style.css',
          targetPath: './style.css',
          kind: 'asset',
          reason: '样式入口',
        },
        {
          sourcePath: './unsupported',
          targetPath: './unsupported',
          kind: 'unsupported-temporary',
          reason: '等待后续支持',
          unsupported: {
            kind: 'temporary',
            reason: '等待后续支持',
            since: '0.0.0',
            issue: 'TODO(test)',
          },
        },
      ],
      readme: '# test\n\n./unsupported\n等待后续支持\n影响说明\n',
      knownDiffs: [
        {
          scope: 'Button',
          kind: 'temporary',
          reason: '存在已知差异',
          impact: '影响说明',
          since: '0.0.0',
          issue: 'TODO(test)',
        },
      ],
    });

    await expect(runL4({ portRoot: root, mode: 'ga' })).rejects.toThrow(
      /temporary|manifest 未声明/
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('L4 允许 README 使用通配 unsupported 说明覆盖展开入口', async () => {
  const root = await mkdtemp(join(tmpdir(), 'vuact-l4-wildcard-unsupported-'));
  try {
    await writeL4PortFixture({
      root,
      packageExports: {
        '.': { types: './dist/index.d.ts', import: './dist/index.js' },
      },
      manifestEntries: [
        {
          sourcePath: '.',
          targetPath: '.',
          kind: 'mixed',
          exports: [],
        },
        {
          sourcePath: './icons/close',
          targetPath: './icons/close',
          kind: 'unsupported-temporary',
          reason: 'deep import 暂不支持',
          source: [{ kind: 'package-exports', viaPattern: './icons/*' }],
          unsupported: {
            kind: 'temporary',
            reason: 'deep import 暂不支持',
            since: '0.0.0',
            issue: 'TODO(deep-import)',
          },
        },
        {
          sourcePath: './style.css',
          targetPath: './style.css',
          kind: 'asset',
          reason: '样式入口',
        },
        {
          sourcePath: './sub',
          targetPath: './sub',
          kind: 'unsupported-temporary',
          reason: 'deep import 暂不支持',
          unsupported: {
            kind: 'temporary',
            reason: 'deep import 暂不支持',
            since: '0.0.0',
            issue: 'TODO(deep-import)',
          },
        },
        {
          sourcePath: './unsupported',
          targetPath: './unsupported',
          kind: 'unsupported-temporary',
          reason: 'deep import 暂不支持',
          unsupported: {
            kind: 'temporary',
            reason: 'deep import 暂不支持',
            since: '0.0.0',
            issue: 'TODO(deep-import)',
          },
        },
      ],
      readme:
        '# test\n\n./icons/*\n./sub\n./unsupported\ndeep import 暂不支持\n影响说明\n',
    });

    await expect(
      runL4({ portRoot: root, mode: 'beta' })
    ).resolves.toMatchObject({
      passed: true,
    });
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('L4 允许 README 以「deep import 不支持 + 指向 meta.json」代替逐条枚举 unsupported', async () => {
  const root = await mkdtemp(join(tmpdir(), 'vuact-l4-category-unsupported-'));
  try {
    await writeL4PortFixture({
      root,
      packageExports: {
        '.': { types: './dist/index.d.ts', import: './dist/index.js' },
      },
      manifestEntries: [
        {
          sourcePath: '.',
          targetPath: '.',
          kind: 'mixed',
          exports: [],
        },
        {
          sourcePath: './icons/close',
          targetPath: './icons/close',
          kind: 'unsupported-temporary',
          reason: 'deep import 暂不支持',
          source: [{ kind: 'package-exports', viaPattern: './icons/*' }],
          unsupported: {
            kind: 'temporary',
            reason: 'deep import 暂不支持',
            since: '0.0.0',
            issue: 'TODO(deep-import)',
          },
        },
        {
          sourcePath: './style.css',
          targetPath: './style.css',
          kind: 'asset',
          reason: '样式入口',
        },
        {
          sourcePath: './sub',
          targetPath: './sub',
          kind: 'unsupported-temporary',
          reason: 'deep import 暂不支持',
          unsupported: {
            kind: 'temporary',
            reason: 'deep import 暂不支持',
            since: '0.0.0',
            issue: 'TODO(deep-import)',
          },
        },
        {
          sourcePath: './unsupported',
          targetPath: './unsupported',
          kind: 'unsupported-temporary',
          reason: 'deep import 暂不支持',
          unsupported: {
            kind: 'temporary',
            reason: 'deep import 暂不支持',
            since: '0.0.0',
            issue: 'TODO(deep-import)',
          },
        },
      ],
      // 不逐个写入口，只说明类别 + 指向机器可读清单
      readme:
        '# test\n\n不支持 deep import，完整清单见 `.vuact-port/meta.json`。\n',
    });

    await expect(
      runL4({ portRoot: root, mode: 'beta' })
    ).resolves.toMatchObject({
      passed: true,
    });
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('L4 既没逐条枚举也没指向 meta.json 时仍然失败', async () => {
  const root = await mkdtemp(join(tmpdir(), 'vuact-l4-category-missing-'));
  try {
    await writeL4PortFixture({
      root,
      packageExports: {
        '.': { types: './dist/index.d.ts', import: './dist/index.js' },
      },
      manifestEntries: [
        {
          sourcePath: '.',
          targetPath: '.',
          kind: 'mixed',
          exports: [],
        },
        {
          sourcePath: './icons/close',
          targetPath: './icons/close',
          kind: 'unsupported-temporary',
          reason: 'deep import 暂不支持',
          source: [{ kind: 'package-exports', viaPattern: './icons/*' }],
          unsupported: {
            kind: 'temporary',
            reason: 'deep import 暂不支持',
            since: '0.0.0',
            issue: 'TODO(deep-import)',
          },
        },
        {
          sourcePath: './style.css',
          targetPath: './style.css',
          kind: 'asset',
          reason: '样式入口',
        },
        {
          sourcePath: './sub',
          targetPath: './sub',
          kind: 'unsupported-temporary',
          reason: 'deep import 暂不支持',
          unsupported: {
            kind: 'temporary',
            reason: 'deep import 暂不支持',
            since: '0.0.0',
            issue: 'TODO(deep-import)',
          },
        },
        {
          sourcePath: './unsupported',
          targetPath: './unsupported',
          kind: 'unsupported-temporary',
          reason: 'deep import 暂不支持',
          unsupported: {
            kind: 'temporary',
            reason: 'deep import 暂不支持',
            since: '0.0.0',
            issue: 'TODO(deep-import)',
          },
        },
      ],
      readme: '# test\n\n组件全部支持。\n',
    });

    await expect(runL4({ portRoot: root, mode: 'beta' })).rejects.toThrow(
      /unsupported 入口/
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
