import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { resolveRecordedPath, toPortRelativePath } from './port-paths.js';

/** 造一个 <tmp>/ports/fixture 形状的端口目录，贴近仓库内 ports/<name> 布局。 */
async function makePortRoot(prefix) {
  const base = await mkdtemp(join(tmpdir(), prefix));
  const root = join(base, 'ports', 'fixture');
  await mkdir(join(root, 'src/components'), { recursive: true });
  return { base, root };
}

test('toPortRelativePath 把端口内绝对路径转成 POSIX 相对路径', async () => {
  const { base, root } = await makePortRoot('vuact-port-paths-rel-');
  try {
    expect(
      toPortRelativePath(root, join(root, 'src/components/input.ts'))
    ).toBe('src/components/input.ts');
  } finally {
    await rm(base, { recursive: true, force: true });
  }
});

test('toPortRelativePath 拒绝端口目录之外的路径', async () => {
  const { base, root } = await makePortRoot('vuact-port-paths-outside-');
  try {
    expect(() =>
      toPortRelativePath(root, join(root, '../other/input.ts'))
    ).toThrow(/必须位于端口目录内/);
  } finally {
    await rm(base, { recursive: true, force: true });
  }
});

test('resolveRecordedPath 按端口根目录解析相对路径', async () => {
  const { base, root } = await makePortRoot('vuact-port-paths-relative-');
  try {
    await writeFile(join(root, 'src/components/input.ts'), '');
    expect(resolveRecordedPath(root, 'src/components/input.ts')).toBe(
      join(root, 'src/components/input.ts')
    );
  } finally {
    await rm(base, { recursive: true, force: true });
  }
});

test('resolveRecordedPath 兼容记录在本端口目录下的历史绝对路径', async () => {
  const { base, root } = await makePortRoot('vuact-port-paths-legacy-same-');
  try {
    const componentPath = join(root, 'src/components/input.ts');
    await writeFile(componentPath, '');
    expect(resolveRecordedPath(root, componentPath)).toBe(componentPath);
  } finally {
    await rm(base, { recursive: true, force: true });
  }
});

test('resolveRecordedPath 把其他 checkout 的绝对路径重挂到当前端口目录', async () => {
  const { base, root } = await makePortRoot('vuact-port-paths-legacy-foreign-');
  try {
    await writeFile(join(root, 'src/components/input.ts'), '');
    expect(
      resolveRecordedPath(
        root,
        '/some/other/checkout/ports/fixture/src/components/input.ts'
      )
    ).toBe(join(root, 'src/components/input.ts'));
  } finally {
    await rm(base, { recursive: true, force: true });
  }
});

test('resolveRecordedPath 即使本机存在同名 checkout 也按当前端口目录解析', async () => {
  const stale = await makePortRoot('vuact-port-paths-stale-');
  const current = await makePortRoot('vuact-port-paths-current-');
  try {
    await writeFile(join(stale.root, 'src/components/input.ts'), '');
    await writeFile(join(current.root, 'src/components/input.ts'), '');
    expect(
      resolveRecordedPath(
        current.root,
        join(stale.root, 'src/components/input.ts')
      )
    ).toBe(join(current.root, 'src/components/input.ts'));
  } finally {
    await rm(stale.base, { recursive: true, force: true });
    await rm(current.base, { recursive: true, force: true });
  }
});
