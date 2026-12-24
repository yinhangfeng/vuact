import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, mkdir, writeFile, rm, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { createExportManifest } from './manifest.js';
import { emitComponentWrappers } from './emit-components.js';
import { emitReexports } from './emit-reexports.js';
import { emitMainEntry, updatePackageExports } from './emit-entries.js';
import { createComponentSpecs, mergeComponentSpecs } from './component-spec.js';
import { inferComponentSpecsFromTypes } from './type-inference.js';
import {
  createCaseManifest,
  createReviewCases,
  emitGeneratedArtifacts,
  emitComponentScaffold,
  emitComponentE2eScaffold,
} from './generated-artifacts.js';
import { writeIfMissing } from './shared/write-if-missing.js';
import { needsE2e } from './needs-e2e.js';

const repoRoot = join(import.meta.dirname, '../../..');
const codegenCli = join(repoRoot, 'port-tools/codegen/src/index.js');

async function createCodegenFixture() {
  const root = await mkdtemp(join(tmpdir(), 'vuact-codegen-cli-'));
  const portRoot = join(root, 'ports/fixture-ui');
  const sourceRoot = join(root, 'node_modules/@fixture/ui');
  await mkdir(join(portRoot, '.vuact-port'), { recursive: true });
  await mkdir(join(portRoot, 'src'), { recursive: true });
  await mkdir(sourceRoot, { recursive: true });
  await writeFile(
    join(portRoot, 'package.json'),
    JSON.stringify({ name: '@vuact/fixture-ui' }, null, 2)
  );
  await writeFile(join(portRoot, 'src/hints.ts'), 'export default {};');
  await writeFile(
    join(portRoot, '.vuact-port/export-hints.ts'),
    `export default {
  entries: {
    '.': {
      kind: 'mixed',
      exports: [{ name: 'Button', type: 'value', handling: 'r2v' }],
    },
  },
};`
  );
  await writeFile(
    join(portRoot, '.vuact-port/config.json'),
    JSON.stringify(
      {
        schemaVersion: 1,
        portName: 'fixture-ui',
        packageName: '@vuact/fixture-ui',
        sourcePackage: '@fixture/ui',
        paths: {
          hints: 'src/hints.ts',
          exportHints: '.vuact-port/export-hints.ts',
          out: 'src',
          manifest: '.vuact-port/export-manifest.json',
        },
      },
      null,
      2
    )
  );
  await writeFile(
    join(sourceRoot, 'package.json'),
    JSON.stringify(
      {
        name: '@fixture/ui',
        version: '1.0.0',
        types: './index.d.ts',
        exports: {
          './package.json': './package.json',
          '.': {
            types: './index.d.ts',
            import: './index.js',
          },
        },
      },
      null,
      2
    )
  );
  await writeFile(
    join(sourceRoot, 'index.d.ts'),
    `export interface ButtonProps {
  value?: string;
  onChange?: (value: string) => void;
}
export declare function Button(props: ButtonProps): unknown;
`
  );
  return { root, portRoot };
}

function runCodegen(root, args) {
  execFileSync(process.execPath, [codegenCli, ...args], {
    cwd: root,
    stdio: 'pipe',
  });
}

async function readFixtureManifest(portRoot) {
  return JSON.parse(
    await readFile(join(portRoot, '.vuact-port/export-manifest.json'), 'utf8')
  );
}

test('根据 package exports 与 export hints 生成 manifest', async () => {
  const manifest = await createExportManifest({
    sourcePackage: '@fixture/ui',
    packageJson: {
      version: '1.0.0',
      exports: {
        '.': './index.js',
        './sub': './sub.js',
        './style.css': './style.css',
        './package.json': './package.json',
      },
    },
    exportHints: {
      entries: {
        '.': {
          kind: 'component',
          exports: [{ name: 'Button', type: 'value', handling: 'r2v' }],
        },
        './style.css': {
          kind: 'asset',
          reason: '样式入口',
        },
      },
    },
  });

  expect(manifest.sourcePackage).toBe('@fixture/ui');
  expect(manifest.entries.find((entry) => entry.sourcePath === '.')?.kind).toBe(
    'component'
  );
  expect(
    manifest.entries.find((entry) => entry.sourcePath === './sub')
  ).toMatchObject({
    kind: 'unsupported-temporary',
    reason: expect.stringContaining('当前阶段只支持主入口'),
  });
  expect(
    manifest.entries.find((entry) => entry.sourcePath === './style.css')?.kind
  ).toBe('asset');
});

test('manifest 将通配 unsupported hint 继承到展开后的具体入口', async () => {
  const root = await mkdtemp(join(tmpdir(), 'vuact-codegen-pattern-hints-'));
  try {
    const packageRoot = join(root, 'pkg');
    await mkdir(join(packageRoot, 'dist/es'), { recursive: true });
    await writeFile(
      join(packageRoot, 'package.json'),
      JSON.stringify({
        name: '@fixture/pattern-ui',
        version: '1.0.0',
        exports: {
          '.': './dist/index.js',
          './es/*': './dist/es/*.js',
          './dist/*': './dist/*.js',
        },
      })
    );
    await writeFile(join(packageRoot, 'dist/index.js'), 'export {};\n');
    await writeFile(join(packageRoot, 'dist/es/button.js'), 'export {};\n');
    await writeFile(join(packageRoot, 'dist/antd.js'), 'export {};\n');

    const manifest = await createExportManifest({
      sourcePackage: '@fixture/pattern-ui',
      packageRoot,
      packageJson: JSON.parse(
        await readFile(join(packageRoot, 'package.json'), 'utf8')
      ),
      exportHints: {
        entries: {
          './es/*': {
            kind: 'unsupported-temporary',
            reason: 'deep import 暂不支持',
            unsupported: {
              kind: 'temporary',
              reason: 'deep import 暂不支持',
              since: '0.0.0',
              issue: 'TODO(pattern)',
            },
          },
          './dist/*': {
            kind: 'unsupported-temporary',
            reason: 'dist 资源暂不支持',
            unsupported: {
              kind: 'temporary',
              reason: 'dist 资源暂不支持',
              since: '0.0.0',
              issue: 'TODO(dist)',
            },
          },
        },
      },
    });

    expect(
      manifest.entries.find((entry) => entry.sourcePath === './es/button')
    ).toMatchObject({
      kind: 'unsupported-temporary',
      reason: 'deep import 暂不支持',
      unsupported: {
        kind: 'temporary',
        issue: 'TODO(pattern)',
      },
    });
    expect(
      manifest.entries.find((entry) => entry.sourcePath === './dist/antd')
    ).toMatchObject({
      kind: 'unsupported-temporary',
      reason: 'dist 资源暂不支持',
    });
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('manifest 在无 exports 时从传统发布布局推导 source-layout 入口', async () => {
  const root = await mkdtemp(join(tmpdir(), 'vuact-codegen-source-layout-'));
  try {
    const packageRoot = join(root, 'pkg');
    await mkdir(join(packageRoot, 'es/button'), { recursive: true });
    await mkdir(join(packageRoot, 'lib/button'), { recursive: true });
    await mkdir(join(packageRoot, 'locale'), { recursive: true });
    await mkdir(join(packageRoot, 'dist'), { recursive: true });
    await writeFile(
      join(packageRoot, 'package.json'),
      JSON.stringify({
        name: '@fixture/layout-ui',
        version: '1.0.0',
        main: 'lib/index.js',
        module: 'es/index.js',
        typings: 'es/index.d.ts',
        files: ['es', 'lib', 'locale', 'dist'],
      })
    );
    await writeFile(join(packageRoot, 'es/index.js'), 'export {};\n');
    await writeFile(join(packageRoot, 'es/index.d.ts'), 'export {};\n');
    await writeFile(join(packageRoot, 'es/button/index.js'), 'export {};\n');
    await writeFile(join(packageRoot, 'es/button/index.d.ts'), 'export {};\n');
    await writeFile(join(packageRoot, 'es/button/demo.test.js'), 'test();\n');
    await writeFile(
      join(packageRoot, 'lib/index.js'),
      'module.exports = {};\n'
    );
    await writeFile(
      join(packageRoot, 'lib/button/index.js'),
      'module.exports = {};\n'
    );
    await writeFile(
      join(packageRoot, 'locale/zh_CN.js'),
      'export default {};\n'
    );
    await writeFile(join(packageRoot, 'locale/zh_CN.d.ts'), 'export {};\n');
    await writeFile(join(packageRoot, 'dist/reset.css'), 'body {}\n');
    await writeFile(join(packageRoot, 'dist/reset.css.map'), '{}\n');
    await writeFile(join(packageRoot, 'dist/antd.min.js.LICENSE.txt'), 'MIT\n');
    await writeFile(join(packageRoot, 'dist/README.md'), '# dist\n');

    const manifest = await createExportManifest({
      sourcePackage: '@fixture/layout-ui',
      packageRoot,
      packageJson: JSON.parse(
        await readFile(join(packageRoot, 'package.json'), 'utf8')
      ),
      exportHints: {
        entries: {},
      },
    });

    expect(manifest.entries).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          sourcePath: './es/button',
          source: expect.arrayContaining([
            expect.objectContaining({
              kind: 'source-layout',
              viaPattern: './es/*',
            }),
          ]),
        }),
        expect.objectContaining({
          sourcePath: './lib/button',
          source: expect.arrayContaining([
            expect.objectContaining({
              kind: 'source-layout',
              viaPattern: './lib/*',
            }),
          ]),
        }),
        expect.objectContaining({
          sourcePath: './locale/zh_CN',
          source: expect.arrayContaining([
            expect.objectContaining({
              kind: 'source-layout',
              viaPattern: './locale/*',
            }),
          ]),
        }),
        expect.objectContaining({
          sourcePath: './dist/reset.css',
          kind: 'asset',
          source: expect.arrayContaining([
            expect.objectContaining({
              kind: 'source-layout',
              viaPattern: './dist/*',
            }),
          ]),
        }),
      ])
    );
    expect(manifest.entries.map((entry) => entry.sourcePath)).not.toEqual(
      expect.arrayContaining([
        './es/button/demo.test',
        './dist/reset',
        './dist/reset.css.map',
        './dist/antd.min.js.LICENSE',
        './dist/README',
      ])
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('CLI 支持通过 --port 读取 port config 并推导 codegen 路径', async () => {
  const { root, portRoot } = await createCodegenFixture();
  try {
    runCodegen(root, ['--port', 'fixture-ui']);

    const manifest = await readFixtureManifest(portRoot);
    const wrapperSource = await readFile(
      join(portRoot, 'src/components/button.ts'),
      'utf8'
    );
    expect(manifest.sourcePackage).toBe('@fixture/ui');
    expect(wrapperSource).toContain("from '@fixture/ui'");
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('CLI 支持位置参数 port，行为等价于 --port', async () => {
  const { root, portRoot } = await createCodegenFixture();
  try {
    runCodegen(root, ['fixture-ui']);

    const manifest = await readFixtureManifest(portRoot);
    expect(manifest.sourcePackage).toBe('@fixture/ui');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('CLI 保留长参数并允许显式参数覆盖 port config', async () => {
  const { root, portRoot } = await createCodegenFixture();
  try {
    const customManifest = join(root, 'custom/export-manifest.json');
    runCodegen(root, [
      '--port',
      'fixture-ui',
      '--source',
      '@fixture/ui',
      '--manifest',
      customManifest,
    ]);
    runCodegen(root, [
      '--source',
      '@fixture/ui',
      '--hints',
      join(portRoot, 'src/hints.ts'),
      '--export-hints',
      join(portRoot, '.vuact-port/export-hints.ts'),
      '--out',
      join(portRoot, 'src'),
    ]);

    const customManifestJson = JSON.parse(
      await readFile(customManifest, 'utf8')
    );
    const manifest = await readFixtureManifest(portRoot);
    expect(customManifestJson.sourcePackage).toBe('@fixture/ui');
    expect(manifest.sourcePackage).toBe('@fixture/ui');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('CLI 使用 --port 但缺少 config 时给出明确错误', async () => {
  const root = await mkdtemp(join(tmpdir(), 'vuact-codegen-missing-config-'));
  try {
    const result = spawnSync(
      process.execPath,
      [codegenCli, '--port', 'missing'],
      {
        cwd: root,
        encoding: 'utf8',
      }
    );

    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain('.vuact-port/config.json');
    expect(result.stderr).toContain('先运行 scaffold 或补充配置');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('生成 wrapper、re-export、入口文件与 package exports', async () => {
  const root = await mkdtemp(join(tmpdir(), 'vuact-codegen-'));
  try {
    const outDir = join(root, 'src');
    await mkdir(outDir, { recursive: true });
    await writeFile(
      join(root, 'package.json'),
      JSON.stringify({ name: '@vuact/fixture' })
    );

    const manifest = await createExportManifest({
      sourcePackage: '@fixture/ui',
      packageJson: {
        version: '1.0.0',
        exports: {
          '.': './index.js',
          './sub': './sub.js',
        },
      },
      exportHints: {
        entries: {
          '.': {
            kind: 'mixed',
            exports: [
              { name: 'Button', type: 'value', handling: 'r2v' },
              { name: 'useTheme', type: 'value', handling: 'reexport' },
            ],
          },
        },
      },
    });

    const components = await emitComponentWrappers({
      outDir,
      sourcePackage: '@fixture/ui',
      manifest,
    });
    const reexports = await emitReexports({
      outDir,
      sourcePackage: '@fixture/ui',
      manifest,
    });
    await emitMainEntry({ outDir, components, reexports });
    await updatePackageExports({ packageRoot: root, manifest });

    const indexSource = await readFile(join(outDir, 'index.ts'), 'utf8');
    const packageJson = JSON.parse(
      await readFile(join(root, 'package.json'), 'utf8')
    );

    expect(indexSource).toMatch(/export \{ Button \}/);
    expect(packageJson.exports['.'].import).toBe('./dist/index.js');
    expect(packageJson.exports['./sub']).toBeUndefined();
    expect(existsSync(join(outDir, 'sub.ts'))).toBe(false);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('合并 ComponentSpec 时手动 hints 覆盖同名推断字段并保留未覆盖字段', async () => {
  const manifest = await createExportManifest({
    sourcePackage: '@fixture/ui',
    packageJson: {
      version: '1.0.0',
      exports: {
        '.': './index.js',
      },
    },
    exportHints: {
      entries: {
        '.': {
          kind: 'mixed',
          exports: [
            { name: 'Input', type: 'value', handling: 'r2v' },
            { name: 'Switch', type: 'value', handling: 'r2v' },
            { name: 'Alert', type: 'value', handling: 'r2v' },
            { name: 'Tooltip', type: 'value', handling: 'r2v' },
          ],
        },
      },
    },
  });
  const baseSpecs = createComponentSpecs({
    sourcePackage: '@fixture/ui',
    manifest,
  });

  const merged = mergeComponentSpecs({
    componentSpecs: baseSpecs,
    inferredHints: {
      Input: {
        vuePropsTransformConfig: {
          modelValue: 'value',
          'onUpdate:modelValue': 'onChange',
          open: 'open',
        },
      },
      Switch: {
        vuePropsTransformConfig: {
          checked: 'checked',
          'onUpdate:checked': 'onChange',
        },
      },
    },
    manualHints: {
      Input: {
        vuePropsTransformConfig: {
          modelValue: 'checked',
        },
      },
      Alert: {
        slotsTransformConfig: {
          description: { elementProp: true },
        },
      },
    },
  });

  expect(merged.find((spec) => spec.componentName === 'Input')).toMatchObject({
    componentName: 'Input',
    configSource: 'mixed',
    options: {
      vuePropsTransformConfig: {
        modelValue: 'checked',
        'onUpdate:modelValue': 'onChange',
        open: 'open',
      },
    },
  });
  expect(merged.find((spec) => spec.componentName === 'Switch')).toMatchObject({
    configSource: 'inferred',
    options: {
      vuePropsTransformConfig: {
        checked: 'checked',
        'onUpdate:checked': 'onChange',
      },
    },
  });
  expect(merged.find((spec) => spec.componentName === 'Alert')).toMatchObject({
    configSource: 'manual',
    options: {
      slotsTransformConfig: {
        description: { elementProp: true },
      },
    },
  });
  expect(merged.find((spec) => spec.componentName === 'Tooltip')).toMatchObject(
    {
      configSource: 'none',
    }
  );
});

test('生成 wrapper 时内联最终配置且不运行时读取 hints', async () => {
  const root = await mkdtemp(join(tmpdir(), 'vuact-codegen-inline-'));
  try {
    const outDir = join(root, 'src');
    const specs = [
      {
        componentName: 'Input',
        exportName: 'Input',
        isDefault: false,
        source: {
          packageName: '@fixture/ui',
          sourcePath: '.',
          exportName: 'Input',
        },
        options: {
          vuePropsTransformConfig: {
            'onUpdate:modelValue': 'onChange',
            modelValue: 'value',
          },
        },
        configSource: 'manual',
      },
      {
        componentName: 'Alert',
        exportName: 'Alert',
        isDefault: false,
        source: {
          packageName: '@fixture/ui',
          sourcePath: '.',
          exportName: 'Alert',
        },
        configSource: 'none',
      },
      {
        componentName: 'DefaultButton',
        exportName: 'default',
        isDefault: true,
        source: {
          packageName: '@fixture/ui',
          sourcePath: './default-button',
          exportName: 'default',
        },
        configSource: 'none',
      },
    ];

    const emitted = await emitComponentWrappers({
      outDir,
      sourcePackage: '@fixture/ui',
      componentSpecs: specs,
    });

    const inputSource = await readFile(emitted[0].filePath, 'utf8');
    const alertSource = await readFile(emitted[1].filePath, 'utf8');
    const defaultButtonSource = await readFile(emitted[2].filePath, 'utf8');
    expect(inputSource).not.toContain('../hints');
    expect(inputSource).not.toContain('DefineComponent');
    expect(alertSource).not.toContain('DefineComponent');
    expect(defaultButtonSource).not.toContain('DefineComponent');
    expect(inputSource).toContain('export const Input = r2v(ReactInput, {');
    expect(inputSource).toContain("'onUpdate:modelValue': 'onChange'");
    expect(inputSource).toContain("modelValue: 'value'");
    expect(alertSource).toContain('export const Alert = r2v(ReactAlert);');
    expect(defaultButtonSource).toContain(
      'const DefaultButton = r2v(ReactDefaultButton);'
    );
    expect(defaultButtonSource).toContain('export default DefaultButton;');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('生成 wrapper 支持 namespace 子组件别名', async () => {
  const root = await mkdtemp(join(tmpdir(), 'vuact-codegen-namespace-'));
  try {
    const outDir = join(root, 'src');
    const emitted = await emitComponentWrappers({
      outDir,
      sourcePackage: '@fixture/ui',
      componentSpecs: [
        {
          componentName: 'SplitterPanel',
          exportName: 'Splitter.Panel',
          isDefault: false,
          source: {
            packageName: '@fixture/ui',
            sourcePath: '.',
            exportName: 'Splitter.Panel',
          },
          options: {
            slotsTransformConfig: {
              default: { transformVNode: true },
            },
          },
          configSource: 'manual',
        },
      ],
    });

    const source = await readFile(emitted[0].filePath, 'utf8');
    expect(source).toContain(
      "import { Splitter as ReactSplitter } from '@fixture/ui';"
    );
    expect(source).not.toContain('DefineComponent');
    expect(source).toContain(
      'export const SplitterPanel = r2v(ReactSplitter.Panel, {'
    );
    expect(source).toContain('transformVNode: true');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('从类型声明推断基础受控组件配置并标记不安全回调', async () => {
  const root = await mkdtemp(join(tmpdir(), 'vuact-codegen-types-'));
  try {
    const packageRoot = join(root, 'node_modules/@fixture/ui');
    await mkdir(packageRoot, { recursive: true });
    await writeFile(
      join(packageRoot, 'package.json'),
      JSON.stringify({
        name: '@fixture/ui',
        version: '1.0.0',
        types: './index.d.ts',
      })
    );
    await writeFile(
      join(packageRoot, 'index.d.ts'),
      `import type React from 'react';
export interface InputProps {
  value?: string;
  onChange?: (value: string) => void;
  suffixIcon?: React.ReactNode;
}
export declare function Input(props: InputProps): React.ReactElement;
export interface UploadProps {
  fileList?: string[];
  onChange?: (info: { file: string; fileList: string[] }, event: Event) => void;
}
export declare function Upload(props: UploadProps): React.ReactElement;
`
    );

    const inferred = await inferComponentSpecsFromTypes({
      sourcePackage: '@fixture/ui',
      packageRoot,
      componentNames: ['Input', 'Upload'],
    });

    expect(inferred.Input).toMatchObject({
      vuePropsTransformConfig: {
        modelValue: 'value',
        'onUpdate:modelValue': 'onChange',
      },
      slotsTransformConfig: {
        suffixIcon: { elementProp: true },
      },
    });
    expect(inferred.Upload.meta.needsManualReview).toBe(true);
    expect(inferred.Upload.meta.review[0].reason).toMatch(/onChange/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('manifest 支持条件导出、通配展开、来源追踪与 hinted-only 入口', async () => {
  const root = await mkdtemp(join(tmpdir(), 'vuact-codegen-manifest-'));
  try {
    const packageRoot = join(root, 'pkg');
    await mkdir(join(packageRoot, 'dist/locale'), { recursive: true });
    await writeFile(
      join(packageRoot, 'package.json'),
      JSON.stringify({
        name: '@fixture/complex-ui',
        version: '1.0.0',
        exports: {
          '.': {
            types: './dist/index.d.ts',
            import: './dist/index.js',
            require: './dist/index.cjs',
          },
          './locale/*': {
            types: './dist/locale/*.d.ts',
            import: './dist/locale/*.js',
          },
          './pkg/*': {
            import: './dist/pkg/*/index.js',
          },
          './style.css': './dist/style.css',
        },
        files: ['dist'],
      })
    );
    await writeFile(
      join(packageRoot, 'dist/index.d.ts'),
      'export declare const version: string;'
    );
    await writeFile(
      join(packageRoot, 'dist/locale/en.js'),
      'export const en = true;'
    );
    await writeFile(
      join(packageRoot, 'dist/locale/en.d.ts'),
      'export declare const en: true;'
    );
    await mkdir(join(packageRoot, 'dist/locale/nested'), { recursive: true });
    await mkdir(join(packageRoot, 'dist/pkg/button'), { recursive: true });
    await writeFile(
      join(packageRoot, 'dist/locale/nested/internal.js'),
      'export const internal = true;'
    );
    await writeFile(
      join(packageRoot, 'dist/pkg/button/index.js'),
      'export const button = true;'
    );
    await writeFile(join(packageRoot, 'dist/style.css'), 'body {}');

    const manifest = await createExportManifest({
      sourcePackage: '@fixture/complex-ui',
      packageRoot,
      packageJson: JSON.parse(
        await readFile(join(packageRoot, 'package.json'), 'utf8')
      ),
      exportHints: {
        entries: {
          './manual-only': {
            kind: 'reexport',
            targetPath: './manual',
            reason: '通过人工 hints 补充',
          },
        },
      },
    });

    expect(manifest.entries).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          sourcePath: '.',
          source: expect.arrayContaining([
            expect.objectContaining({
              kind: 'package-exports',
              conditions: ['import', 'require', 'types'],
            }),
          ]),
        }),
        expect.objectContaining({
          sourcePath: './locale/en',
          kind: 'unsupported-temporary',
          source: expect.arrayContaining([
            expect.objectContaining({
              kind: 'package-exports',
              viaPattern: './locale/*',
            }),
          ]),
        }),
        expect.objectContaining({
          sourcePath: './manual-only',
          targetPath: './manual',
          kind: 'unsupported-temporary',
          source: expect.arrayContaining([
            expect.objectContaining({
              kind: 'manual-hint',
            }),
          ]),
        }),
        expect.objectContaining({
          sourcePath: './pkg/button',
          kind: 'unsupported-temporary',
        }),
      ])
    );
    expect(
      manifest.entries.some(
        (entry) => entry.sourcePath === './locale/nested/internal'
      )
    ).toBe(false);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('re-export 生成支持 type、alias、default、namespace 与 imperative 聚合', async () => {
  const root = await mkdtemp(join(tmpdir(), 'vuact-codegen-reexports-'));
  try {
    const outDir = join(root, 'src');
    await mkdir(outDir, { recursive: true });
    const manifest = {
      sourcePackage: '@fixture/complex-ui',
      sourceVersion: '1.0.0',
      entries: [
        {
          sourcePath: '.',
          targetPath: '.',
          kind: 'mixed',
          exports: [
            { name: 'Button', type: 'value', handling: 'r2v' },
            { name: 'ButtonProps', type: 'type', handling: 'reexport' },
            {
              name: 'useTheme',
              type: 'value',
              handling: 'reexport',
              as: 'usePortTheme',
            },
            {
              name: 'default',
              type: 'default',
              handling: 'reexport',
              as: 'DefaultTheme',
            },
            {
              name: 'Theme',
              type: 'namespace',
              handling: 'reexport',
              as: 'ThemeNamespace',
            },
            {
              name: 'TreeSelect.SHOW_PARENT',
              type: 'value',
              handling: 'reexport',
              as: 'TreeSelectSHOW_PARENT',
            },
            { name: 'message', type: 'value', handling: 'imperative' },
          ],
        },
      ],
    };

    const reexports = await emitReexports({
      outDir,
      sourcePackage: '@fixture/complex-ui',
      manifest,
    });
    await emitMainEntry({ outDir, components: [], reexports });

    const reexportSource = await readFile(
      join(outDir, 'reexports/index.ts'),
      'utf8'
    );
    const imperativeSource = await readFile(
      join(outDir, 'imperative.ts'),
      'utf8'
    );
    const indexSource = await readFile(join(outDir, 'index.ts'), 'utf8');

    expect(reexportSource).toContain(
      "export type { ButtonProps } from '@fixture/complex-ui';"
    );
    expect(reexportSource).toContain(
      "export { useTheme as usePortTheme } from '@fixture/complex-ui';"
    );
    expect(reexportSource).toContain(
      "export { default as DefaultTheme } from '@fixture/complex-ui';"
    );
    expect(reexportSource).toContain(
      "export * as ThemeNamespace from '@fixture/complex-ui';"
    );
    expect(reexportSource).toContain(
      "import { TreeSelect as ReactTreeSelect } from '@fixture/complex-ui';"
    );
    expect(reexportSource).toContain(
      'export const TreeSelectSHOW_PARENT = ReactTreeSelect.SHOW_PARENT;'
    );
    expect(imperativeSource).toContain(
      "export { message } from '@fixture/complex-ui';"
    );
    expect(indexSource).toContain("export * from './imperative';");
    expect(existsSync(join(outDir, 'icons/close.ts'))).toBe(false);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('入口生成会清理不再 supported 的历史 generated subpath entry', async () => {
  const root = await mkdtemp(join(tmpdir(), 'vuact-codegen-clean-entries-'));
  try {
    const outDir = join(root, 'src');
    await mkdir(join(outDir, 'es'), { recursive: true });
    await mkdir(join(outDir, 'manual'), { recursive: true });
    await writeFile(
      join(outDir, 'es/button.ts'),
      "// 该文件由 vuact codegen 生成。\nexport * from '../reexports/es-button';\n"
    );
    await writeFile(
      join(outDir, 'manual/keep.ts'),
      'export const manuallyMaintained = true;\n'
    );

    await emitMainEntry({ outDir, components: [], reexports: [] });

    expect(existsSync(join(outDir, 'es/button.ts'))).toBe(false);
    expect(existsSync(join(outDir, 'manual/keep.ts'))).toBe(true);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('根据 manifest 与 ComponentSpec 生成 case manifest、review cases、tests 与 stories', async () => {
  const root = await mkdtemp(join(tmpdir(), 'vuact-codegen-generated-'));
  try {
    const portRoot = join(root, 'port');
    await mkdir(portRoot, { recursive: true });
    const manifest = {
      sourcePackage: '@fixture/ui',
      sourceVersion: '1.0.0',
      entries: [
        {
          sourcePath: '.',
          targetPath: '.',
          kind: 'mixed',
          exports: [
            { name: 'Button', type: 'value', handling: 'r2v' },
            { name: 'Upload', type: 'value', handling: 'r2v' },
          ],
        },
      ],
    };
    const componentSpecs = [
      {
        componentName: 'Button',
        exportName: 'Button',
        isDefault: false,
        source: {
          packageName: '@fixture/ui',
          sourcePath: '.',
          exportName: 'Button',
        },
        options: {
          vuePropsTransformConfig: {
            modelValue: 'value',
            'onUpdate:modelValue': 'onChange',
          },
          slotsTransformConfig: {
            suffixIcon: { elementProp: true },
          },
        },
        configSource: 'mixed',
      },
      {
        componentName: 'Upload',
        exportName: 'Upload',
        isDefault: false,
        source: {
          packageName: '@fixture/ui',
          sourcePath: '.',
          exportName: 'Upload',
        },
        configSource: 'manual-review',
        review: [
          {
            kind: 'unsafe-callback',
            reason: 'onChange 回调签名无法安全推断为简单 v-model',
          },
        ],
      },
    ];

    const caseManifest = createCaseManifest({
      packageName: '@vuact/fixture-ui',
      sourcePackage: '@fixture/ui',
      manifest,
      componentSpecs,
    });
    const reviewCases = createReviewCases({
      packageName: '@vuact/fixture-ui',
      sourcePackage: '@fixture/ui',
      componentSpecs,
    });
    await mkdir(join(portRoot, 'stories/generated'), { recursive: true });
    await mkdir(join(portRoot, 'stories/manual'), { recursive: true });
    await mkdir(join(portRoot, 'stories/enhanced'), { recursive: true });
    await writeFile(
      join(portRoot, 'stories/generated/button.stories.ts'),
      '// old generated component story\n'
    );
    await writeFile(
      join(portRoot, 'stories/generated/upload.review.stories.ts'),
      '// old generated review story\n'
    );
    await writeFile(
      join(portRoot, 'stories/manual/button.stories.ts'),
      '// manual story should not be cleaned\n'
    );
    await writeFile(
      join(portRoot, 'stories/enhanced/button.stories.ts'),
      '// enhanced story should not be cleaned\n'
    );
    await emitGeneratedArtifacts({
      portRoot,
      packageName: '@vuact/fixture-ui',
      caseManifest,
      reviewCases,
    });

    const caseManifestSource = JSON.parse(
      await readFile(join(portRoot, '.vuact-port/case-manifest.json'), 'utf8')
    );
    const reviewCasesSource = JSON.parse(
      await readFile(join(portRoot, '.vuact-port/review-cases.json'), 'utf8')
    );
    const smokeSource = await readFile(
      join(portRoot, 'tests/generated/smoke.spec.ts'),
      'utf8'
    );
    const modelSource = await readFile(
      join(portRoot, 'tests/generated/model.spec.ts'),
      'utf8'
    );
    const eventSource = await readFile(
      join(portRoot, 'tests/generated/event.spec.ts'),
      'utf8'
    );
    const slotSource = await readFile(
      join(portRoot, 'tests/generated/slot.spec.ts'),
      'utf8'
    );
    expect(
      existsSync(join(portRoot, 'stories/generated/button.stories.tsx'))
    ).toBe(true);
    expect(
      existsSync(join(portRoot, 'stories/generated/upload.review.stories.tsx'))
    ).toBe(true);
    expect(
      existsSync(join(portRoot, 'stories/generated/button.stories.ts'))
    ).toBe(false);
    expect(
      existsSync(join(portRoot, 'stories/generated/upload.review.stories.ts'))
    ).toBe(false);
    expect(existsSync(join(portRoot, 'stories/manual/button.stories.ts'))).toBe(
      true
    );
    expect(
      existsSync(join(portRoot, 'stories/enhanced/button.stories.ts'))
    ).toBe(true);
    const storySource = await readFile(
      join(portRoot, 'stories/generated/button.stories.tsx'),
      'utf8'
    );
    const manualStorySource = await readFile(
      join(portRoot, 'stories/generated/upload.review.stories.tsx'),
      'utf8'
    );
    const visualSource = await readFile(
      join(portRoot, 'tests/visual/generated.stories.spec.ts'),
      'utf8'
    );

    expect(caseManifestSource.components[0]).toMatchObject({
      name: 'Button',
      cases: expect.arrayContaining([
        expect.objectContaining({ kind: 'smoke' }),
        expect.objectContaining({ kind: 'model' }),
        expect.objectContaining({ kind: 'slot' }),
      ]),
    });
    expect(reviewCasesSource.cases[0]).toMatchObject({
      componentName: 'Upload',
      reason: expect.stringMatching(/onChange/),
    });
    expect(smokeSource).toContain('expect(portExports.Button).toBeDefined()');
    expect(modelSource).toContain('Button modelValue <-> value');
    expect(eventSource).toContain('Button 事件 onUpdate:modelValue');
    expect(slotSource).toContain('Button slot suffixIcon');
    expect(storySource).toContain("title: 'Generated/Button'");
    expect(storySource).not.toContain('import { h');
    expect(storySource).not.toContain('createElement');
    expect(storySource).not.toContain("from 'react'");
    expect(storySource).not.toContain('h(portExports.Button');
    expect(storySource).toContain('<portExports.Button');
    expect(storySource).toContain('export const ModelModelValue');
    expect(storySource).toContain('export const EventOnUpdateModelValue');
    expect(storySource).toContain(
      '"onUpdate:modelValue": (..._args: unknown[]) => {'
    );
    expect(storySource).toContain('export const SlotSuffixIcon');
    expect(manualStorySource).toContain('需要人工审阅');
    expect(visualSource).toContain('generated-button--smoke');
    expect(visualSource).toContain('generated-button--model-model-value');
    expect(visualSource).toContain(
      'generated-button--event-on-update-model-value'
    );
    expect(visualSource).toContain('generated-button--slot-suffix-icon');
    expect(visualSource).toContain('generated-review-upload--needs-review');
    expect(visualSource).toContain(
      "const releaseMode = process.env.VUACT_RELEASE_MODE ?? 'beta';"
    );
    expect(visualSource).toContain('GA 模式不允许遗留 temporary L3 阻塞项');
    expect(visualSource).toContain(
      "test.describe('@vuact/fixture-ui generated interaction stories'"
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('生成的 open model story 使用布尔状态并保留 before/after 文案', async () => {
  const root = await mkdtemp(join(tmpdir(), 'vuact-codegen-open-story-'));
  try {
    const portRoot = join(root, 'port');
    await mkdir(portRoot, { recursive: true });
    const manifest = {
      sourcePackage: '@fixture/ui',
      sourceVersion: '1.0.0',
      entries: [
        {
          sourcePath: '.',
          targetPath: '.',
          kind: 'mixed',
          exports: [{ name: 'Modal', type: 'value', handling: 'r2v' }],
        },
      ],
    };
    const componentSpecs = [
      {
        componentName: 'Modal',
        exportName: 'Modal',
        isDefault: false,
        source: {
          packageName: '@fixture/ui',
          sourcePath: '.',
          exportName: 'Modal',
        },
        options: {
          // antd Modal 的 open 是布尔受控 prop，story 必须传布尔值，
          // 否则字符串 truthy 会让 Modal 一开就遮挡触发器。
          vuePropsTransformConfig: {
            open: 'open',
            'onUpdate:open': 'onOpenChange',
          },
        },
        configSource: 'mixed',
      },
    ];

    const caseManifest = createCaseManifest({
      packageName: '@vuact/fixture-ui',
      sourcePackage: '@fixture/ui',
      manifest,
      componentSpecs,
    });
    const reviewCases = createReviewCases({
      packageName: '@vuact/fixture-ui',
      sourcePackage: '@fixture/ui',
      componentSpecs,
    });
    await emitGeneratedArtifacts({
      portRoot,
      packageName: '@vuact/fixture-ui',
      caseManifest,
      reviewCases,
    });

    expect(
      existsSync(join(portRoot, 'stories/generated/modal.stories.tsx'))
    ).toBe(true);
    const storySource = await readFile(
      join(portRoot, 'stories/generated/modal.stories.tsx'),
      'utf8'
    );
    const visualSource = await readFile(
      join(portRoot, 'tests/visual/generated.stories.spec.ts'),
      'utf8'
    );

    // open story 应使用布尔 ref 驱动 Modal 的 open prop。
    expect(storySource).toContain('export const ModelOpen');
    expect(storySource).toContain('const value = ref(false)');
    expect(storySource).toContain('value.value = true');
    expect(storySource).toContain('"open": value.value');
    expect(storySource).toContain(
      '<portExports.Modal {...(componentProps as any)} />'
    );
    expect(storySource).not.toContain('import { h');
    expect(storySource).not.toContain('h(portExports.Modal');
    expect(storySource).not.toContain('createElement');
    // 展示状态仍要让 L3 能断言 before:open / after:open 文案。
    expect(storySource).toContain("'before:open'");
    expect(storySource).toContain("'after:open'");
    expect(storySource).not.toContain("'open': value.value");
    expect(storySource).not.toContain("open: 'before:open'");

    // 交互 story 仍以 after:open 作为 L3 断言文案。
    expect(visualSource).toContain('after:open');
    expect(visualSource).toContain('generated-modal--model-open');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('生成的 L3 visual spec 包含 Storybook Vuact runtime 防回归检查', async () => {
  const root = await mkdtemp(join(tmpdir(), 'vuact-codegen-runtime-spec-'));
  try {
    const portRoot = join(root, 'port');
    await mkdir(portRoot, { recursive: true });
    const manifest = {
      sourcePackage: '@fixture/ui',
      sourceVersion: '1.0.0',
      entries: [
        {
          sourcePath: '.',
          targetPath: '.',
          kind: 'mixed',
          exports: [{ name: 'Button', type: 'value', handling: 'r2v' }],
        },
      ],
    };
    const componentSpecs = [
      {
        componentName: 'Button',
        exportName: 'Button',
        isDefault: false,
        source: {
          packageName: '@fixture/ui',
          sourcePath: '.',
          exportName: 'Button',
        },
        configSource: 'none',
      },
    ];

    const caseManifest = createCaseManifest({
      packageName: '@vuact/fixture-ui',
      sourcePackage: '@fixture/ui',
      manifest,
      componentSpecs,
    });
    const reviewCases = createReviewCases({
      packageName: '@vuact/fixture-ui',
      sourcePackage: '@fixture/ui',
      componentSpecs,
    });
    await emitGeneratedArtifacts({
      portRoot,
      packageName: '@vuact/fixture-ui',
      caseManifest,
      reviewCases,
    });

    const runtimeSpec = await readFile(
      join(portRoot, 'tests/visual/storybook-vuact-runtime.spec.ts'),
      'utf8'
    );

    // 静态检查：.storybook/main.ts 必须配置 React -> Vuact alias 与 optimizeDeps.exclude。
    expect(runtimeSpec).toContain("readFile('.storybook/main.ts'");
    expect(runtimeSpec).toContain("readFile('.storybook/preview.ts'");
    expect(runtimeSpec).toContain('optimizeDeps');
    expect(runtimeSpec).toContain("'react/jsx-runtime'");
    expect(runtimeSpec).toContain("'react-dom'");
    expect(runtimeSpec).toContain("import 'vuact/setup-scheduler'");
    expect(runtimeSpec).toContain("import 'vuact-dom/register-dom-components'");

    // 动态检查：iframe 不应加载原始 react / react-dom 资源。
    expect(runtimeSpec).toContain('page.goto(');
    expect(runtimeSpec).toContain('performance');
    expect(runtimeSpec).toContain('node_modules');
    expect(runtimeSpec).toMatch(/react\|react-dom/);
    expect(runtimeSpec).toContain('pageerror');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

// ===== Phase 1: writeIfMissing + needsE2e =====

test('writeIfMissing 在文件不存在时写入内容', async () => {
  const root = await mkdtemp(join(tmpdir(), 'vuact-write-if-missing-'));
  try {
    const filePath = join(root, 'nested/dir/file.txt');
    const result = await writeIfMissing(filePath, 'hello');
    expect(result).toBe(true);
    const written = await readFile(filePath, 'utf8');
    expect(written).toBe('hello');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('writeIfMissing 在文件存在时跳过写入且不修改原内容', async () => {
  const root = await mkdtemp(join(tmpdir(), 'vuact-write-if-missing-skip-'));
  try {
    const filePath = join(root, 'file.txt');
    await mkdir(root, { recursive: true });
    await writeFile(filePath, 'original');
    const result = await writeIfMissing(filePath, 'new content');
    expect(result).toBe(false);
    const after = await readFile(filePath, 'utf8');
    expect(after).toBe('original');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('needsE2e 命中 overlay 类组件名称（Modal / Drawer / Tooltip）', () => {
  for (const name of ['Modal', 'Drawer', 'Tooltip', 'Popover', 'Popconfirm']) {
    const result = needsE2e({
      component: { name, cases: [{ kind: 'smoke', id: `${name}:smoke` }] },
      hints: {},
    });
    expect(result).toBe(true);
  }
});

test('needsE2e 命中 open / visible 类布尔 prop 的组件', () => {
  const result = needsE2e({
    component: {
      name: 'CustomDialog',
      cases: [
        { kind: 'smoke', id: 'CustomDialog:smoke' },
        { kind: 'model', id: 'CustomDialog:open', name: 'open' },
      ],
    },
    hints: {},
  });
  expect(result).toBe(true);
});

test('needsE2e 不命中纯静态组件（Divider）', () => {
  const result = needsE2e({
    component: {
      name: 'Divider',
      cases: [{ kind: 'smoke', id: 'Divider:smoke' }],
    },
    hints: {},
  });
  expect(result).toBe(false);
});

test('needsE2e 尊重 hints.forceE2e 强制启用', () => {
  const result = needsE2e({
    component: {
      name: 'Divider',
      cases: [{ kind: 'smoke', id: 'Divider:smoke' }],
    },
    hints: { forceE2e: true },
  });
  expect(result).toBe(true);
});

test('needsE2e 尊重 hints.skipE2e 强制关闭', () => {
  const result = needsE2e({
    component: {
      name: 'Modal',
      cases: [{ kind: 'smoke', id: 'Modal:smoke' }],
    },
    hints: { skipE2e: true },
  });
  expect(result).toBe(false);
});

// ===== Phase 2: emitComponentScaffold（component vitest 样板） =====

test('emitComponentScaffold 为每个组件生成含 smoke 与 todo 清单的 vitest 样板', async () => {
  const root = await mkdtemp(join(tmpdir(), 'vuact-component-scaffold-'));
  try {
    const portRoot = join(root, 'port');
    await mkdir(portRoot, { recursive: true });

    const caseManifest = {
      schemaVersion: 1,
      packageName: '@vuact/fixture-ui',
      sourcePackage: '@fixture/ui',
      generatedAt: new Date().toISOString(),
      components: [
        {
          name: 'Button',
          configSource: 'inferred',
          cases: [
            { kind: 'smoke', id: 'Button:smoke' },
            {
              kind: 'model',
              id: 'Button:loading',
              name: 'loading',
              target: 'modelValue',
            },
            {
              kind: 'event',
              id: 'Button:onUpdate:loading',
              name: 'onUpdate:loading',
            },
            { kind: 'slot', id: 'Button:slot:icon', name: 'icon' },
          ],
        },
      ],
    };

    await emitComponentScaffold({
      portRoot,
      packageName: '@vuact/fixture-ui',
      caseManifest,
    });

    const spec = await readFile(
      join(portRoot, 'tests/component/button.spec.ts'),
      'utf8'
    );

    // 顶部应有"由 codegen 首次生成、后续不覆盖"的中文注释。
    expect(spec).toMatch(/codegen 首次生成/);
    expect(spec).toMatch(/不覆盖/);
    // smoke 默认退化为 it.todo —— vuact + jsdom + 任意 React 组件的兼容性
    // 无法静态保证，由 AI / 人工补全 mount 断言。
    expect(spec).toContain("import { mount } from '@vue/test-utils'");
    expect(spec).toContain("import { Button } from '../../src'");
    expect(spec).toContain("it.todo('能独立挂载')");
    expect(spec).toMatch(/补充.*mount/);
    // model / event / slot 来源于 case-manifest，渲染为 it.todo。
    expect(spec).toContain("it.todo('支持 v-model:loading 双向同步')");
    expect(spec).toContain("it.todo('触发 onUpdate:loading 事件");
    expect(spec).toContain("it.todo('icon slot 渲染");
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('emitComponentScaffold 把 namespace 子件归并到主件文件', async () => {
  const root = await mkdtemp(join(tmpdir(), 'vuact-component-scaffold-ns-'));
  try {
    const portRoot = join(root, 'port');
    await mkdir(portRoot, { recursive: true });

    const caseManifest = {
      schemaVersion: 1,
      packageName: '@vuact/fixture-ui',
      sourcePackage: '@fixture/ui',
      generatedAt: new Date().toISOString(),
      components: [
        {
          name: 'Form',
          configSource: 'inferred',
          cases: [
            { kind: 'smoke', id: 'Form:smoke' },
            {
              kind: 'namespace',
              id: 'Form:Form.Item',
              exportName: 'Form.Item',
            },
            {
              kind: 'namespace',
              id: 'Form:Form.List',
              exportName: 'Form.List',
            },
          ],
        },
      ],
    };

    await emitComponentScaffold({
      portRoot,
      packageName: '@vuact/fixture-ui',
      caseManifest,
    });

    const spec = await readFile(
      join(portRoot, 'tests/component/form.spec.ts'),
      'utf8'
    );

    // namespace 子件以 it.todo 形式归并到同一主件文件，不单独生成文件。
    expect(spec).toContain("it.todo('Form.Item 子件能挂载')");
    expect(spec).toContain("it.todo('Form.List 子件能挂载')");
    expect(
      existsSync(join(portRoot, 'tests/component/form-item.spec.ts'))
    ).toBe(false);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('emitComponentScaffold 在必填 props 时把 smoke 退化为 it.todo', async () => {
  const root = await mkdtemp(join(tmpdir(), 'vuact-component-scaffold-req-'));
  try {
    const portRoot = join(root, 'port');
    await mkdir(portRoot, { recursive: true });

    const caseManifest = {
      schemaVersion: 1,
      packageName: '@vuact/fixture-ui',
      sourcePackage: '@fixture/ui',
      generatedAt: new Date().toISOString(),
      components: [
        {
          name: 'DatePicker',
          configSource: 'inferred',
          requiredProps: ['value'],
          cases: [{ kind: 'smoke', id: 'DatePicker:smoke' }],
        },
      ],
    };

    await emitComponentScaffold({
      portRoot,
      packageName: '@vuact/fixture-ui',
      caseManifest,
    });

    const spec = await readFile(
      join(portRoot, 'tests/component/date-picker.spec.ts'),
      'utf8'
    );

    // 必填 props 时 smoke 应退化为 it.todo，避免样板首次生成就挂。
    expect(spec).toContain("it.todo('能独立挂载')");
    expect(spec).toMatch(/补充必填/);
    expect(spec).not.toContain('expect(wrapper.exists()).toBe(true)');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('emitComponentScaffold 不覆盖人工区已存在文件', async () => {
  const root = await mkdtemp(join(tmpdir(), 'vuact-component-scaffold-keep-'));
  try {
    const portRoot = join(root, 'port');
    const componentDir = join(portRoot, 'tests/component');
    await mkdir(componentDir, { recursive: true });
    const filePath = join(componentDir, 'button.spec.ts');
    await writeFile(filePath, '// 人工编写的测试');

    const caseManifest = {
      schemaVersion: 1,
      packageName: '@vuact/fixture-ui',
      sourcePackage: '@fixture/ui',
      generatedAt: new Date().toISOString(),
      components: [
        {
          name: 'Button',
          configSource: 'inferred',
          cases: [{ kind: 'smoke', id: 'Button:smoke' }],
        },
      ],
    };

    await emitComponentScaffold({
      portRoot,
      packageName: '@vuact/fixture-ui',
      caseManifest,
    });

    const after = await readFile(filePath, 'utf8');
    expect(after).toBe('// 人工编写的测试');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

// ===== Phase 3: emitComponentE2eScaffold（component Playwright 样板） =====

test('emitComponentE2eScaffold 默认为每个组件生成 e2e 样板', async () => {
  const root = await mkdtemp(join(tmpdir(), 'vuact-component-e2e-'));
  try {
    const portRoot = join(root, 'port');
    await mkdir(portRoot, { recursive: true });

    const caseManifest = {
      schemaVersion: 1,
      packageName: '@vuact/fixture-ui',
      sourcePackage: '@fixture/ui',
      generatedAt: new Date().toISOString(),
      components: [
        {
          name: 'Modal',
          configSource: 'inferred',
          cases: [
            { kind: 'smoke', id: 'Modal:smoke' },
            {
              kind: 'model',
              id: 'Modal:open',
              name: 'open',
              target: 'modelValue',
            },
          ],
        },
        {
          name: 'AlertTitle',
          configSource: 'inferred',
          cases: [
            { kind: 'smoke', id: 'AlertTitle:smoke' },
            {
              kind: 'model',
              id: 'AlertTitle:open',
              name: 'open',
              target: 'modelValue',
            },
          ],
        },
        {
          name: 'Divider',
          configSource: 'none',
          cases: [{ kind: 'smoke', id: 'Divider:smoke' }],
        },
      ],
    };

    await emitComponentE2eScaffold({
      portRoot,
      packageName: '@vuact/fixture-ui',
      caseManifest,
    });

    const modalSpec = await readFile(
      join(portRoot, 'tests/component-e2e/modal.spec.ts'),
      'utf8'
    );
    expect(modalSpec).toMatch(/codegen 首次生成/);
    expect(modalSpec).toContain("from '@playwright/test'");
    expect(modalSpec).toContain('page.goto(');
    expect(modalSpec).toContain('iframe.html?id=generated-modal--smoke');
    // 占位策略：不再生成 test.fixme 空壳（会让 skipped 计数虚高且从不运行），
    // 改为「可执行的最小交互断言 + 显式 backlog」。三件事一起断言：
    // 1) 文件头声明本文件不生成占位用例；2) 没有任何 fixme/skip 占位；
    // 3) 确实生成了可自动跑的最小交互用例。
    expect(modalSpec).toContain('本文件不生成占位用例');
    expect(modalSpec).not.toMatch(/test\.fixme\(/);
    expect(modalSpec).toMatch(/最小交互不破坏 story/);
    expect(modalSpec).toContain('sb-show-errordisplay');

    // Storybook 的 title 段不会把 PascalCase 拆成 kebab，e2e 样板必须与
    // generated stories 使用同一套 story id 规则。
    const alertTitleSpec = await readFile(
      join(portRoot, 'tests/component-e2e/alert-title.spec.ts'),
      'utf8'
    );
    expect(alertTitleSpec).toContain(
      'iframe.html?id=generated-alerttitle--smoke'
    );

    // 静态组件 Divider 也应生成 e2e 文件，避免全组件验收缺口。
    const dividerSpec = await readFile(
      join(portRoot, 'tests/component-e2e/divider.spec.ts'),
      'utf8'
    );
    expect(dividerSpec).toContain('iframe.html?id=generated-divider--smoke');
    expect(dividerSpec).toContain('sb-show-errordisplay');

    // 反占位的另一半：确实无法从导出签名推断的组件级交互项，必须落进显式
    // backlog（json + md），而不是留在 spec 里当 fixme。Modal 有 open model
    // → 三条可见性相关项；Divider 没有 → 零条。
    const backlogJson = JSON.parse(
      await readFile(join(portRoot, '.vuact-port/e2e-backlog.json'), 'utf8')
    );
    const modalEntry = backlogJson.components.find(
      (item) => item.component === 'Modal'
    );
    expect(modalEntry.backlog).toHaveLength(3);
    expect(modalEntry.automated).toEqual([
      'Modal smoke',
      'Modal 最小交互不破坏 story',
    ]);
    expect(modalEntry.specPath).toBe('tests/component-e2e/modal.spec.ts');
    const dividerEntry = backlogJson.components.find(
      (item) => item.component === 'Divider'
    );
    expect(dividerEntry.backlog).toEqual([]);
    expect(backlogJson.componentsWithBacklog).toBe(2); // Modal + AlertTitle

    const backlogMd = await readFile(
      join(portRoot, '.vuact-port/e2e-backlog.md'),
      'utf8'
    );
    expect(backlogMd).toContain('不再有 `test.fixme` 空占位');
    expect(backlogMd).toContain('| Modal |');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('emitComponentE2eScaffold 尊重 skipE2e 并写入覆盖报告', async () => {
  const root = await mkdtemp(join(tmpdir(), 'vuact-component-e2e-skip-'));
  try {
    const portRoot = join(root, 'port');
    await mkdir(portRoot, { recursive: true });

    const caseManifest = {
      schemaVersion: 1,
      packageName: '@vuact/fixture-ui',
      sourcePackage: '@fixture/ui',
      generatedAt: new Date().toISOString(),
      components: [
        {
          name: 'Button',
          configSource: 'inferred',
          cases: [{ kind: 'smoke', id: 'Button:smoke' }],
        },
        {
          name: 'CanvasChart',
          configSource: 'inferred',
          cases: [{ kind: 'smoke', id: 'CanvasChart:smoke' }],
        },
      ],
    };

    await emitComponentScaffold({
      portRoot,
      packageName: '@vuact/fixture-ui',
      caseManifest,
    });
    await emitComponentE2eScaffold({
      portRoot,
      packageName: '@vuact/fixture-ui',
      caseManifest,
      componentHints: {
        CanvasChart: { skipE2e: true },
      },
    });

    expect(
      existsSync(join(portRoot, 'tests/component-e2e/button.spec.ts'))
    ).toBe(true);
    expect(
      existsSync(join(portRoot, 'tests/component-e2e/canvas-chart.spec.ts'))
    ).toBe(false);

    const report = JSON.parse(
      await readFile(
        join(portRoot, '.vuact-port/test-shell-coverage.json'),
        'utf8'
      )
    );
    expect(report.component.total).toBe(2);
    expect(report.componentE2e.total).toBe(2);
    expect(report.componentE2e.skipped).toEqual(['CanvasChart']);
    expect(report.componentE2e.missing).toEqual([]);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('emitComponentE2eScaffold 报告缺失的 component 壳子且不把组合 e2e 算作单组件覆盖', async () => {
  const root = await mkdtemp(join(tmpdir(), 'vuact-component-e2e-coverage-'));
  try {
    const portRoot = join(root, 'port');
    await mkdir(join(portRoot, 'tests/component-e2e/compositions'), {
      recursive: true,
    });
    await writeFile(
      join(portRoot, 'tests/component-e2e/compositions/button.spec.ts'),
      '// 组合用例不应算作单组件覆盖'
    );

    const caseManifest = {
      schemaVersion: 1,
      packageName: '@vuact/fixture-ui',
      sourcePackage: '@fixture/ui',
      generatedAt: new Date().toISOString(),
      components: [
        {
          name: 'Button',
          configSource: 'inferred',
          cases: [{ kind: 'smoke', id: 'Button:smoke' }],
        },
      ],
    };

    await emitComponentE2eScaffold({
      portRoot,
      packageName: '@vuact/fixture-ui',
      caseManifest,
    });

    const report = JSON.parse(
      await readFile(
        join(portRoot, '.vuact-port/test-shell-coverage.json'),
        'utf8'
      )
    );
    expect(report.component.missing).toEqual(['Button']);
    expect(report.componentE2e.covered).toEqual(['Button']);
    expect(report.componentE2e.missing).toEqual([]);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('emitComponentE2eScaffold 不覆盖人工区已存在的 playwright 文件', async () => {
  const root = await mkdtemp(join(tmpdir(), 'vuact-component-e2e-keep-'));
  try {
    const portRoot = join(root, 'port');
    const e2eDir = join(portRoot, 'tests/component-e2e');
    await mkdir(e2eDir, { recursive: true });
    const filePath = join(e2eDir, 'modal.spec.ts');
    await writeFile(filePath, '// 人工编写的 playwright 测试');

    const caseManifest = {
      schemaVersion: 1,
      packageName: '@vuact/fixture-ui',
      sourcePackage: '@fixture/ui',
      generatedAt: new Date().toISOString(),
      components: [
        {
          name: 'Modal',
          configSource: 'inferred',
          cases: [{ kind: 'smoke', id: 'Modal:smoke' }],
        },
      ],
    };

    await emitComponentE2eScaffold({
      portRoot,
      packageName: '@vuact/fixture-ui',
      caseManifest,
    });

    const after = await readFile(filePath, 'utf8');
    expect(after).toBe('// 人工编写的 playwright 测试');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('manifest 不重复生成已被 source-layout 匹配的通配 manual-hint 入口', async () => {
  const root = await mkdtemp(join(tmpdir(), 'vuact-codegen-wildcard-hint-'));
  try {
    const packageRoot = join(root, 'pkg');
    await mkdir(join(packageRoot, 'locale'), { recursive: true });
    await writeFile(
      join(packageRoot, 'package.json'),
      JSON.stringify({
        name: '@fixture/wildcard-hint-ui',
        version: '1.0.0',
        main: 'lib/index.js',
        files: ['locale'],
      })
    );
    await writeFile(
      join(packageRoot, 'locale/zh_CN.js'),
      'export default {};\n'
    );

    const manifest = await createExportManifest({
      sourcePackage: '@fixture/wildcard-hint-ui',
      packageRoot,
      packageJson: JSON.parse(
        await readFile(join(packageRoot, 'package.json'), 'utf8')
      ),
      exportHints: {
        entries: {
          './locale/*': {
            kind: 'unsupported-temporary',
            reason: '通配 locale 暂不支持',
            unsupported: {
              kind: 'temporary',
              reason: '通配 locale 暂不支持',
              since: '0.0.0-beta',
              issue: 'TODO(locale-wildcard)',
            },
          },
        },
      },
    });

    expect(
      manifest.entries.some((entry) => entry.sourcePath === './locale/*')
    ).toBe(false);
    expect(manifest.entries).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          sourcePath: './locale/zh_CN',
          reason: '通配 locale 暂不支持',
          source: expect.arrayContaining([
            expect.objectContaining({ kind: 'source-layout' }),
            expect.objectContaining({
              kind: 'manual-hint',
              viaPattern: './locale/*',
            }),
          ]),
        }),
      ])
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
