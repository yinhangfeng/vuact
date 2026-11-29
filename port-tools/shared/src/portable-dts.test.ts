import { existsSync, readFileSync } from 'node:fs';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { afterEach, describe, expect, it } from 'vitest';

import { generatePortableDts } from './portable-dts';

const roots: string[] = [];

async function createPortFixture() {
  const root = await mkdtemp(join(tmpdir(), 'vuact-portable-dts-'));
  roots.push(root);

  await mkdir(join(root, 'src/components'), { recursive: true });
  await mkdir(join(root, 'src/reexports'), { recursive: true });
  await writeFile(
    join(root, 'src/index.ts'),
    "export * from './components/button';\nexport * from './components/select';\n"
  );
  await writeFile(
    join(root, 'src/imperative.ts'),
    'export const imperative = true;\n'
  );
  await writeFile(
    join(root, 'src/reexports/index.ts'),
    "export { Button as ReactButton } from '@fixture/react-ui';\n"
  );

  return root;
}

async function writeComponent(root: string, name: string, source: string) {
  await writeFile(join(root, 'src/components', `${name}.ts`), source);
}

async function readDist(root: string, name: string) {
  return readFile(join(root, 'dist/components', `${name}.d.ts`), 'utf8');
}

afterEach(async () => {
  await Promise.all(
    roots.splice(0).map((root) => rm(root, { recursive: true, force: true }))
  );
});

describe('portable wrapper d.ts', () => {
  it('为无 options wrapper 生成 ToVuactDefineComponent 声明', async () => {
    const root = await createPortFixture();
    await writeComponent(
      root,
      'button',
      [
        "import { r2v } from 'vuact';",
        "import { Button as ReactButton } from '@fixture/react-ui';",
        '',
        'export const Button = r2v(ReactButton);',
        '',
      ].join('\n')
    );

    await generatePortableDts({ root });

    await expect(readDist(root, 'button')).resolves.toContain(
      'export declare const Button: ToVuactDefineComponent<typeof ReactButton>;'
    );
  });

  it('为 slotsTransformConfig wrapper 生成 ToVuactDefineComponentWithOptions 声明', async () => {
    const root = await createPortFixture();
    await writeComponent(
      root,
      'select',
      [
        "import { r2v } from 'vuact';",
        "import { Select as ReactSelect } from '@fixture/react-ui';",
        '',
        'export const Select = r2v(ReactSelect, {',
        '  slotsTransformConfig: {',
        '    default: {',
        '      transformVNode: true,',
        '    },',
        '  },',
        '});',
        '',
      ].join('\n')
    );

    await generatePortableDts({ root });

    const declaration = await readDist(root, 'select');
    expect(declaration).toContain(
      'import { ToVuactDefineComponentWithOptions } from'
    );
    expect(declaration).toContain('declare const selectOptions: {');
    expect(declaration).toContain('readonly slotsTransformConfig: {');
    expect(declaration).toContain('readonly transformVNode: true;');
    expect(declaration).toContain(
      'export declare const Select: ToVuactDefineComponentWithOptions<typeof ReactSelect, typeof selectOptions>;'
    );
  });

  it('将 vuePropsTransformConfig 的字符串 key、函数和嵌套对象转成可发布类型', async () => {
    const root = await createPortFixture();
    await writeComponent(
      root,
      'input',
      [
        "import { r2v } from 'vuact';",
        "import { Input as ReactInput } from '@fixture/react-ui';",
        '',
        'export const Input = r2v(ReactInput, {',
        '  vuePropsTransformConfig: {',
        "    modelValue: 'value',",
        "    'onUpdate:modelValue': {",
        "      prop: 'onChange',",
        '      transform: (value: string) => value.trim(),',
        '    },',
        '  },',
        '});',
        '',
      ].join('\n')
    );

    await generatePortableDts({ root });

    const declaration = await readDist(root, 'input');
    expect(declaration).toContain('readonly modelValue: "value";');
    expect(declaration).toContain('readonly "onUpdate:modelValue": {');
    expect(declaration).toContain('readonly prop: "onChange";');
    expect(declaration).toContain(
      'readonly transform: (...args: any[]) => any;'
    );
  });

  it('为每个 src/components wrapper 生成对应 dist/components 声明', async () => {
    const root = await createPortFixture();
    await writeComponent(
      root,
      'button',
      [
        "import { r2v } from 'vuact';",
        "import { Button as ReactButton } from '@fixture/react-ui';",
        '',
        'export const Button = r2v(ReactButton);',
        '',
      ].join('\n')
    );
    await writeComponent(
      root,
      'select',
      [
        "import { r2v } from 'vuact';",
        "import { Select as ReactSelect } from '@fixture/react-ui';",
        '',
        'export const Select = r2v(ReactSelect);',
        '',
      ].join('\n')
    );

    await generatePortableDts({ root });

    expect(existsSync(join(root, 'dist/components/button.d.ts'))).toBe(true);
    expect(existsSync(join(root, 'dist/components/select.d.ts'))).toBe(true);
  });

  it('生成声明不包含 DefineComponent<any> wrapper 回退', async () => {
    const root = await createPortFixture();
    await writeComponent(
      root,
      'button',
      [
        "import { r2v } from 'vuact';",
        "import { Button as ReactButton } from '@fixture/react-ui';",
        '',
        'export const Button = r2v(ReactButton);',
        '',
      ].join('\n')
    );

    await generatePortableDts({ root });

    const declaration = await readDist(root, 'button');
    expect(declaration).not.toContain('DefineComponent<any, any>');
    expect(declaration).not.toContain('DefineComponent<any>');
  });

  it('遇到不可解析 wrapper 时给出静态 wrapper 形态错误', async () => {
    const root = await createPortFixture();
    await writeComponent(
      root,
      'dynamic',
      [
        "import { r2v } from 'vuact';",
        "import { Dynamic as ReactDynamic } from '@fixture/react-ui';",
        '',
        'const dynamicOptions = { slotsTransformConfig: {} };',
        'export const Dynamic = r2v(ReactDynamic, dynamicOptions);',
        '',
      ].join('\n')
    );

    expect(() => generatePortableDts({ root })).toThrow(
      /静态 wrapper|inline options|codegen/
    );
  });

  it('复制公开入口声明', async () => {
    const root = await createPortFixture();
    await writeComponent(
      root,
      'button',
      [
        "import { r2v } from 'vuact';",
        "import { Button as ReactButton } from '@fixture/react-ui';",
        '',
        'export const Button = r2v(ReactButton);',
        '',
      ].join('\n')
    );

    await generatePortableDts({ root });

    expect(readFileSync(join(root, 'dist/index.d.ts'), 'utf8')).toContain(
      "export * from './components/button';"
    );
    expect(readFileSync(join(root, 'dist/imperative.d.ts'), 'utf8')).toContain(
      'imperative'
    );
    expect(
      readFileSync(join(root, 'dist/reexports/index.d.ts'), 'utf8')
    ).toContain('ReactButton');
  });

  it('支持 default export wrapper 声明', async () => {
    const root = await createPortFixture();
    await writeComponent(
      root,
      'default-button',
      [
        "import { r2v } from 'vuact';",
        "import ReactDefaultButton from '@fixture/react-ui';",
        '',
        'const DefaultButton = r2v(ReactDefaultButton);',
        '',
        'export default DefaultButton;',
        '',
      ].join('\n')
    );

    await generatePortableDts({ root });

    const declaration = await readDist(root, 'default-button');
    expect(declaration).toContain(
      "import ReactDefaultButton from '@fixture/react-ui';"
    );
    expect(declaration).toContain(
      'declare const DefaultButton: ToVuactDefineComponent<typeof ReactDefaultButton>;'
    );
    expect(declaration).toContain('export default DefaultButton;');
  });
});
