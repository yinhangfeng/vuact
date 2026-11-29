import { existsSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { afterEach, describe, expect, it } from 'vitest';

const rootDir = join(import.meta.dirname, '../../..');
const portName = 'template-test-ui';
const portDir = join(rootDir, 'ports', portName);

function runScaffold() {
  execFileSync(
    process.execPath,
    [
      'port-tools/scaffold/src/index.js',
      '--port',
      portName,
      '--source',
      '@scope/react-ui',
      '--source-repo',
      'https://github.com/example/react-ui.git',
      '--skip-install',
    ],
    {
      cwd: rootDir,
      stdio: 'pipe',
    }
  );
}

function runScaffoldWithoutSourceRepo() {
  return spawnSync(
    process.execPath,
    [
      'port-tools/scaffold/src/index.js',
      '--port',
      portName,
      '--source',
      '@scope/react-ui',
      '--skip-install',
    ],
    {
      cwd: rootDir,
      encoding: 'utf8',
    }
  );
}

function readJson(relativePath) {
  return JSON.parse(readFileSync(join(portDir, relativePath), 'utf8'));
}

function listFiles(dir) {
  if (!existsSync(dir)) {
    return [];
  }

  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? listFiles(path) : [path];
  });
}

afterEach(() => {
  rmSync(portDir, { recursive: true, force: true });
});

describe('scaffold-vuact-port', () => {
  it('基于 EJS 模板生成终态 port 项目结构', () => {
    runScaffold();

    const packageJson = readJson('package.json');
    expect(packageJson.name).toBe('@vuact/template-test-ui');
    expect(packageJson.peerDependencies['@scope/react-ui']).toBe('*');
    expect(packageJson.devDependencies.storybook).toBe('^10.4.0');
    expect(packageJson.devDependencies.vitest).toBe('^4.1.6');
    expect(packageJson.devDependencies['@playwright/test']).toBe('^1.60.0');
    expect(packageJson.devDependencies['vite-plugin-dts']).toBeUndefined();
    expect(packageJson.devDependencies['vite-plugin-commonjs']).toBe('^0.10.0');
    expect(packageJson.devDependencies.tsup).toBeUndefined();
    // Storybook docs addon 会在 preview iframe 中重新引入原始 react-dom，
    // 与 Vuact runtime 冲突，因此 port 模板默认不再依赖 docs addon。
    expect(
      packageJson.devDependencies['@storybook/addon-docs']
    ).toBeUndefined();
    expect(packageJson.scripts.build).toBe('vite build');
    expect(packageJson.scripts.typecheck).toBe(
      'tsc -p tsconfig.typecheck.json'
    );
    expect(packageJson.scripts).toMatchObject({
      'test:l1': expect.any(String),
      'test:l2': expect.any(String),
      'test:l3': expect.any(String),
      'test:l4': expect.any(String),
      storybook: expect.any(String),
      'storybook:build': expect.any(String),
      build: expect.any(String),
      typecheck: expect.any(String),
    });
    expect(packageJson.scripts['test:l1']).toBe(
      'node ../../port-tools/test/src/index.js l1 --port .'
    );
    expect(packageJson.scripts['test:l4']).toBe(
      'node ../../port-tools/test/src/index.js l4 --port .'
    );
    expect(existsSync(join(portDir, 'vite.config.ts'))).toBe(true);
    expect(existsSync(join(portDir, 'tsconfig.typecheck.json'))).toBe(true);
    expect(existsSync(join(portDir, 'tsup.config.ts'))).toBe(false);
    const viteConfig = readFileSync(join(portDir, 'vite.config.ts'), 'utf8');
    expect(viteConfig).toContain('../../port-tools/shared/src/portable-dts');
    expect(viteConfig).toContain('createPortableDtsPlugin');
    expect(viteConfig).not.toContain('vite-plugin-dts');
    expect(viteConfig).not.toContain('writePortableComponentDeclarations');
    expect(viteConfig).not.toContain('emitComponentDeclaration');

    for (const path of [
      'tests/generated/smoke.spec.ts',
      'tests/visual/storybook-visual.spec.ts',
      'stories/generated/overview.stories.tsx',
      '.storybook/main.ts',
      '.storybook/preview.ts',
      '.vuact-port/case-manifest.json',
      '.vuact-port/review-cases.json',
      '.vuact-port/known-diffs.json',
    ]) {
      expect(existsSync(join(portDir, path)), path).toBe(true);
    }
    expect(
      listFiles(portDir).filter((path) => path.endsWith('.gitkeep'))
    ).toEqual([]);
    expect(existsSync(join(portDir, 'playground'))).toBe(false);

    const overviewStory = readFileSync(
      join(portDir, 'stories/generated/overview.stories.tsx'),
      'utf8'
    );
    expect(overviewStory).not.toContain('import { defineComponent, h }');
    expect(overviewStory).not.toContain('h(');
    expect(overviewStory).toContain(
      '<section style="font-family: sans-serif; padding: 24px;">'
    );
    expect(overviewStory).toContain(
      'React UI 库 @scope/react-ui 的 Vuact port 已创建。'
    );

    // Storybook 必须按 Vuact runtime 接管 React 入口，避免 antd 一类
    // React UI 库在 preview iframe 中加载原始 react / react-dom。
    const storybookMain = readFileSync(
      join(portDir, '.storybook/main.ts'),
      'utf8'
    );
    expect(storybookMain).toContain("'react/jsx-runtime': 'vuact/jsx-runtime'");
    expect(storybookMain).toContain(
      "'react/jsx-dev-runtime': 'vuact/jsx-dev-runtime'"
    );
    expect(storybookMain).toMatch(/react: 'vuact'/);
    expect(storybookMain).toContain("'react-dom/client': 'vuact-dom/client'");
    expect(storybookMain).toContain("'react-dom/server': 'vuact-dom/server'");
    expect(storybookMain).toContain(
      "'react-dom/test-utils': 'vuact-dom/test-utils'"
    );
    expect(storybookMain).toContain("'react-dom': 'vuact-dom'");
    expect(storybookMain).toMatch(/optimizeDeps:\s*{[^}]*exclude:\s*\[/);
    expect(storybookMain).toContain("'react'");
    expect(storybookMain).toContain("'react-dom'");
    // 不再默认启用 docs addon，避免重新加载原始 React DOM。
    expect(storybookMain).not.toContain('@storybook/addon-docs');

    const storybookPreview = readFileSync(
      join(portDir, '.storybook/preview.ts'),
      'utf8'
    );
    // preview 必须按 Vuact 应用入口顺序初始化 runtime，
    // 且初始化必须在引入 Storybook 类型 / 导出 Preview 之前发生。
    expect(storybookPreview).toMatch(
      /import 'vuact\/setup-scheduler';\s*\nimport 'vuact\/setup-renderer';\s*\nimport 'vuact-dom\/register-dom-components';/
    );
    const previewSchedulerIdx = storybookPreview.indexOf(
      "import 'vuact/setup-scheduler'"
    );
    const previewTypeIdx = storybookPreview.indexOf("from '@storybook/");
    expect(previewSchedulerIdx).toBeGreaterThanOrEqual(0);
    expect(previewTypeIdx).toBeGreaterThan(previewSchedulerIdx);

    const vitestConfig = readFileSync(
      join(portDir, 'vitest.config.ts'),
      'utf8'
    );
    // L2 Vitest 也必须接管 React 入口，避免 node_modules 依赖绕过 Vuact runtime。
    expect(vitestConfig).toContain(
      "{ find: 'react/jsx-runtime', replacement: 'vuact/jsx-runtime' }"
    );
    expect(vitestConfig).toContain(
      "{ find: 'react/jsx-dev-runtime', replacement: 'vuact/jsx-dev-runtime' }"
    );
    expect(vitestConfig).toContain("{ find: /^react$/, replacement: 'vuact' }");
    expect(vitestConfig).toContain(
      "{ find: 'react-dom/client', replacement: 'vuact-dom/client' }"
    );
    expect(vitestConfig).toContain(
      "{ find: 'react-dom/server', replacement: 'vuact-dom/server' }"
    );
    expect(vitestConfig).toContain(
      "{ find: 'react-dom/test-utils', replacement: 'vuact-dom/test-utils' }"
    );
    expect(vitestConfig).toContain(
      "{ find: /^react-dom$/, replacement: 'vuact-dom' }"
    );
    expect(vitestConfig).toContain(
      "replacement: '@ant-design/cssinjs-utils/es'"
    );
    expect(vitestConfig).toContain("replacement: '@ant-design/cssinjs/es'");
    expect(vitestConfig).toContain("replacement: '@rc-component/util/es'");
    expect(vitestConfig).toContain("replacement: '@rc-component/motion/es'");
    expect(vitestConfig).toContain("replacement: '@rc-component/steps/es'");
    expect(vitestConfig).toContain(
      "replacement: '@rc-component/pagination/es'"
    );
    expect(vitestConfig).toContain(
      "replacement: '@rc-component/notification/es'"
    );
    expect(vitestConfig).toContain("replacement: '@rc-component/drawer/es'");
    expect(vitestConfig).toContain("replacement: '@rc-component/dialog/es'");
    expect(vitestConfig).toContain("replacement: '@rc-component/form/es'");
    expect(vitestConfig).toContain("replacement: '@rc-component/image/es'");
    expect(vitestConfig).toContain(
      "replacement: '@rc-component/mutate-observer/es'"
    );
    expect(vitestConfig).toContain("replacement: '@rc-component/portal/es'");
    expect(vitestConfig).toContain("replacement: '@rc-component/trigger/es'");
    expect(vitestConfig).toContain(
      "replacement: '@rc-component/resize-observer/es'"
    );
    expect(vitestConfig).toContain("replacement: '@rc-component/input/es'");
    expect(vitestConfig).toContain(
      "replacement: '@rc-component/input-number/es'"
    );
    expect(vitestConfig).toContain("replacement: '@rc-component/select/es'");
    expect(vitestConfig).toContain("replacement: '@rc-component/mentions/es'");
    expect(vitestConfig).toContain("replacement: '@rc-component/checkbox/es'");
    expect(vitestConfig).toContain("replacement: '@rc-component/tabs/es'");
    expect(vitestConfig).toContain("replacement: '@rc-component/switch/es'");
    expect(vitestConfig).toContain("replacement: '@rc-component/slider/es'");
    expect(vitestConfig).toContain("replacement: '@rc-component/segmented/es'");
    expect(vitestConfig).toContain("replacement: '@rc-component/rate/es'");
    expect(vitestConfig).toContain(
      "replacement: '@rc-component/color-picker/es'"
    );
    expect(vitestConfig).toContain("replacement: '@rc-component/cascader/es'");
    expect(vitestConfig).toContain("replacement: '@rc-component/menu/es'");
    expect(vitestConfig).toContain("replacement: '@rc-component/table/es'");
    expect(vitestConfig).toContain("replacement: '@rc-component/tree/es'");
    expect(vitestConfig).toContain(
      "replacement: '@rc-component/tree-select/es'"
    );
    expect(vitestConfig).toContain("replacement: '@rc-component/upload/es'");
    expect(vitestConfig).toContain("replacement: '@rc-component/qrcode/es'");
    expect(vitestConfig).toContain(
      "replacement: '@emotion/hash/dist/hash.esm.js'"
    );
    expect(vitestConfig).toContain('plugins: [commonjs()]');
    expect(vitestConfig).toMatch(/ssr:\s*{[\s\S]*noExternal:\s*\[/);
    expect(vitestConfig).toContain('/^antd(\\/.*)?$/');
    expect(vitestConfig).toContain('/^@ant-design\\//');
    expect(vitestConfig).toContain('/^@rc-component\\//');
    expect(vitestConfig).toContain('/^rc-/');
    expect(vitestConfig).toMatch(/optimizeDeps:\s*{[\s\S]*exclude:\s*\[/);
    expect(vitestConfig).toContain("'react'");
    expect(vitestConfig).toContain("'react-dom'");

    expect(readJson('.vuact-port/case-manifest.json')).toMatchObject({
      packageName: '@vuact/template-test-ui',
      sourcePackage: '@scope/react-ui',
      components: [],
    });
    expect(readJson('.vuact-port/config.json')).toEqual({
      schemaVersion: 1,
      portName: 'template-test-ui',
      packageName: '@vuact/template-test-ui',
      sourcePackage: '@scope/react-ui',
      sourceRepository: 'https://github.com/example/react-ui.git',
      upstream: {
        path: '.vuact-port/upstream',
      },
      paths: {
        hints: 'src/hints.ts',
        exportHints: '.vuact-port/export-hints.ts',
        out: 'src',
        manifest: '.vuact-port/export-manifest.json',
      },
    });
  });

  it('缺少 source repository 时拒绝创建新 port', () => {
    const result = runScaffoldWithoutSourceRepo();

    expect(result.status).not.toBe(0);
    expect(`${result.stderr}\n${result.stdout}`).toContain('--source-repo');
    expect(existsSync(portDir)).toBe(false);
  });

  it('重复运行不会覆盖已有文件，但会补齐缺失目录', async () => {
    await mkdir(portDir, { recursive: true });
    await writeFile(join(portDir, 'README.md'), '用户已有内容\n');

    runScaffold();

    expect(readFileSync(join(portDir, 'README.md'), 'utf8')).toBe(
      '用户已有内容\n'
    );
    expect(existsSync(join(portDir, '.storybook/main.ts'))).toBe(true);
    expect(existsSync(join(portDir, 'tests/generated/smoke.spec.ts'))).toBe(
      true
    );
  });

  it('生成的 Vite 配置只发现可发布入口', async () => {
    runScaffold();

    await mkdir(join(portDir, 'src/icons'), { recursive: true });
    await mkdir(join(portDir, 'src/es'), { recursive: true });
    await mkdir(join(portDir, 'src/lib'), { recursive: true });
    await mkdir(join(portDir, 'src/components'), { recursive: true });
    await mkdir(join(portDir, 'src/reexports'), { recursive: true });
    await mkdir(join(portDir, 'src/overrides'), { recursive: true });
    await writeFile(join(portDir, 'src/sub.ts'), 'export const sub = true;\n');
    await writeFile(
      join(portDir, 'src/icons/close.ts'),
      'export const close = true;\n'
    );
    await writeFile(
      join(portDir, 'src/es/button.ts'),
      'export const staleEsEntry = true;\n'
    );
    await writeFile(
      join(portDir, 'src/lib/button.ts'),
      'export const staleLibEntry = true;\n'
    );
    await writeFile(
      join(portDir, 'src/hints.ts'),
      'export const hints = true;\n'
    );
    await writeFile(
      join(portDir, 'src/components/button.ts'),
      'export const Button = true;\n'
    );
    await writeFile(
      join(portDir, 'src/reexports/sub.ts'),
      'export const internal = true;\n'
    );
    await writeFile(
      join(portDir, 'src/overrides/button.ts'),
      'export const override = true;\n'
    );

    const configModule = await import(
      `${join(portDir, 'vite.config.ts')}?t=${Date.now()}`
    );

    expect(configModule.discoverPortEntries(portDir)).toEqual({
      index: './src/index.ts',
    });
  });

  it('fixture port 的 Vite build 生成 exports 对应产物', () => {
    const fixtureRoot = join(rootDir, 'ports/fixture-react-ui');
    const result = spawnSync(
      'pnpm',
      ['-F', '@vuact/fixture-react-ui', 'build'],
      {
        cwd: rootDir,
        encoding: 'utf8',
        shell: process.platform === 'win32',
      }
    );

    expect(result.status, result.stderr || result.stdout).toBe(0);
    for (const path of ['dist/index.js', 'dist/index.d.ts']) {
      expect(existsSync(join(fixtureRoot, path)), path).toBe(true);
    }
    expect(existsSync(join(fixtureRoot, 'dist/sub.js'))).toBe(false);
    expect(existsSync(join(fixtureRoot, 'dist/icons/close.js'))).toBe(false);
  });
});
