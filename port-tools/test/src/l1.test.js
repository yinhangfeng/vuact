import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { runL1 } from './l1.js';

async function writePortFixture({
  root,
  wrapperSource,
  configSource = 'manual',
  recordedFilePath,
}) {
  const componentPath = join(root, 'src/components/input.ts');
  await mkdir(join(root, 'src/components'), { recursive: true });
  await mkdir(join(root, '.vuact-port'), { recursive: true });
  await writeFile(
    join(root, 'package.json'),
    JSON.stringify({ name: 'fixture' })
  );
  await writeFile(
    join(root, '.vuact-port/export-manifest.json'),
    JSON.stringify({ entries: [] })
  );
  await writeFile(componentPath, wrapperSource);
  await writeFile(
    join(root, '.vuact-port/meta.json'),
    JSON.stringify({
      components: [
        {
          name: 'Input',
          filePath: recordedFilePath ?? 'src/components/input.ts',
          configSource,
        },
      ],
      reexports: [],
      needsManualReview: [],
    })
  );
  return componentPath;
}

test('L1 允许内联 R2VOptions 的自包含 wrapper', async () => {
  const root = await mkdtemp(join(tmpdir(), 'vuact-l1-valid-'));
  try {
    await writePortFixture({
      root,
      wrapperSource:
        "import { r2v } from 'vuact';\nimport { Input as ReactInput } from '@fixture/ui';\n\nexport const Input = r2v(ReactInput, { vuePropsTransformConfig: { modelValue: 'value' } });\n",
    });

    await expect(runL1({ portRoot: root })).resolves.toMatchObject({
      passed: true,
      components: 1,
    });
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('L1 拒绝运行时读取 hints 的旧式 wrapper', async () => {
  const root = await mkdtemp(join(tmpdir(), 'vuact-l1-invalid-'));
  try {
    await writePortFixture({
      root,
      wrapperSource:
        "import { r2v } from 'vuact';\nimport { Input as ReactInput } from '@fixture/ui';\nimport hints from '../hints';\n\nconst componentHints = hints;\nexport const Input = r2v(ReactInput, componentHints.Input);\n",
    });

    await expect(runL1({ portRoot: root })).rejects.toThrow(/运行时导入 hints/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('L1 兼容历史 meta 里其他 checkout 的绝对路径', async () => {
  const base = await mkdtemp(join(tmpdir(), 'vuact-l1-legacy-'));
  const root = join(base, 'ports/fixture');
  try {
    await mkdir(root, { recursive: true });
    await writePortFixture({
      root,
      wrapperSource:
        "import { r2v } from 'vuact';\nimport { Input as ReactInput } from '@fixture/ui';\n\nexport const Input = r2v(ReactInput, { vuePropsTransformConfig: { modelValue: 'value' } });\n",
      recordedFilePath:
        '/another/machine/checkout/ports/fixture/src/components/input.ts',
    });

    await expect(runL1({ portRoot: root })).resolves.toMatchObject({
      passed: true,
      components: 1,
    });
  } finally {
    await rm(base, { recursive: true, force: true });
  }
});
