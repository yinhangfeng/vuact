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
    "export * from './components/button';\nexport * from './components/select';\nexport * from './components/input';\nexport * from './reexports';\nexport * from './imperative';\n"
  );
  // index.ts 引用的每个目标都必须真实存在：portable d.ts 会按 src 树解析相对
  // 说明符并补 `.js`，解析不到就直接报错。各用例可以覆盖写其中任何一个。
  for (const name of ['button', 'select', 'input']) {
    await writeFile(
      join(root, 'src/components', `${name}.ts`),
      [
        "import { r2v } from 'vuact';",
        `import { ${name} as React${name} } from '@fixture/react-ui';`,
        '',
        `export const ${name} = r2v(React${name});`,
        '',
      ].join('\n')
    );
  }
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
      "export * from './components/button.js';"
    );
    expect(readFileSync(join(root, 'dist/imperative.d.ts'), 'utf8')).toContain(
      'imperative'
    );
    expect(
      readFileSync(join(root, 'dist/reexports/index.d.ts'), 'utf8')
    ).toContain('ReactButton');
  });

  it('公开入口声明的相对说明符补 .js，目录 index 也指向 index.js', async () => {
    const root = await createPortFixture();

    await generatePortableDts({ root });

    const declaration = readFileSync(join(root, 'dist/index.d.ts'), 'utf8');
    expect(declaration).toContain("from './components/select.js';");
    // `./reexports` 是目录，ESM 不做目录 index 解析，必须显式写 index.js
    expect(declaration).toContain("from './reexports/index.js';");
    expect(declaration).toContain("from './imperative.js';");
    expect(declaration).not.toMatch(/from '\.[^']*(?<!\.js)';/);
  });

  it('相对说明符解析不到源文件时直接报错', async () => {
    const root = await createPortFixture();
    await writeFile(
      join(root, 'src/index.ts'),
      "export * from './components/missing';\n"
    );

    expect(() => generatePortableDts({ root })).toThrow(
      /无法解析相对说明符 \.\/components\/missing/
    );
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
