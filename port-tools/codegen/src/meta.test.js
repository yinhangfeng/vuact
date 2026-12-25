import { join } from 'node:path';
import { expect, test } from 'vitest';
import { createMeta } from './meta.js';

const portRoot = '/repo/ports/fixture';

test('createMeta 写入相对端口根目录的路径', () => {
  const meta = createMeta({
    portRoot,
    sourcePackage: '@fixture/ui',
    manifest: { entries: [] },
    components: [
      {
        componentName: 'Input',
        filePath: join(portRoot, 'src/components/input.ts'),
      },
    ],
    reexports: [
      {
        sourcePath: '.',
        filePath: join(portRoot, 'src/reexports/index.ts'),
      },
    ],
  });

  expect(meta.components[0].filePath).toBe('src/components/input.ts');
  expect(meta.reexports[0].filePath).toBe('src/reexports/index.ts');
  expect(JSON.stringify(meta)).not.toContain('/repo/ports/fixture');
});

test('createMeta 拒绝端口目录之外的产物路径', () => {
  expect(() =>
    createMeta({
      portRoot,
      sourcePackage: '@fixture/ui',
      manifest: { entries: [] },
      components: [
        { componentName: 'Input', filePath: '/repo/other/input.ts' },
      ],
      reexports: [],
    })
  ).toThrow(/必须位于端口目录内/);
});
