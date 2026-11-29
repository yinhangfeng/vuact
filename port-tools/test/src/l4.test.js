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
      sourcePackage: '@vuact-fixture/react-ui',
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
