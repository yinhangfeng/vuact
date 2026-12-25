import { describe, expect, it } from 'vitest';
import {
  assertNoWorkspaceLeft,
  collectExportPaths,
  collectRequiredPaths,
  findDanglingReexports,
  PublishError,
} from '../release/publish-package.mjs';

/**
 * 这些校验都跑在 `pnpm pack` 出来的产物 manifest / 文件清单上：
 * 发布链路只走 pnpm（workspace: 展开、publishConfig 改写都是 pnpm 原生行为），
 * 脚本负责确认「产物里真的有所声明的入口」。
 */
describe('collectExportPaths', () => {
  it('递归收集 conditions / 数组 / 嵌套 exports 里的相对路径并去重', () => {
    const paths = collectExportPaths({
      '.': {
        types: './dist/index.d.ts',
        import: './dist/index.js',
        module: './dist/index.js',
      },
      './client': [{ default: './dist/client.js' }, './dist/client.js'],
      './package.json': './package.json',
      './not-relative': 'not-relative.js',
    });

    expect(paths.sort()).toEqual([
      './dist/client.js',
      './dist/index.d.ts',
      './dist/index.js',
      './package.json',
    ]);
  });

  it('没有 exports 时返回空数组', () => {
    expect(collectExportPaths(undefined)).toEqual([]);
  });
});

describe('collectRequiredPaths', () => {
  it('合并 exports 与 main/module/types/bin，去掉 ./ 前缀并去重', () => {
    const { exportPaths, required } = collectRequiredPaths({
      exports: {
        '.': { types: './dist/index.d.ts', import: './dist/index.js' },
      },
      main: './dist/index.js',
      module: './dist/index.js',
      types: './dist/index.d.ts',
      bin: { vuact: './dist/cli.js', alias: './dist/cli.js' },
    });

    expect(exportPaths.sort()).toEqual([
      './dist/index.d.ts',
      './dist/index.js',
    ]);
    expect(required.sort()).toEqual([
      'dist/cli.js',
      'dist/index.d.ts',
      'dist/index.js',
    ]);
  });

  it('bin 为字符串时同样收集', () => {
    const { required } = collectRequiredPaths({ bin: './dist/cli.js' });
    expect(required).toEqual(['dist/cli.js']);
  });
});

describe('assertNoWorkspaceLeft', () => {
  it('依赖字段里残留 workspace: 时报错并列出全部条目', () => {
    expect(() =>
      assertNoWorkspaceLeft({
        dependencies: { a: 'workspace:*' },
        peerDependencies: { b: 'workspace:^' },
        optionalDependencies: { c: '^1.0.0' },
      })
    ).toThrow(PublishError);

    try {
      assertNoWorkspaceLeft({
        dependencies: { a: 'workspace:*' },
        peerDependencies: { b: 'workspace:^' },
      });
    } catch (error) {
      expect(error.message).toContain('dependencies.a = workspace:*');
      expect(error.message).toContain('peerDependencies.b = workspace:^');
    }
  });

  it('devDependencies 不参与产物解析，不拦截', () => {
    expect(() =>
      assertNoWorkspaceLeft({
        devDependencies: { internal: 'workspace:*' },
        peerDependencies: { vue: '^3.5.13' },
      })
    ).not.toThrow();
  });
});

describe('findDanglingReexports', () => {
  const files = new Set([
    'dist/index.d.ts',
    'dist/components/button.d.ts',
    'dist/utils/index.d.ts',
    'dist/hooks.d.ts',
  ]);

  it('只报告产物里找不到对应声明文件的 re-export', () => {
    const source = [
      "export { Button } from './components/button';",
      "export * from './utils';",
      "export { useThing } from './hooks.js';",
      "export { Missing } from './components/missing';",
    ].join('\n');

    const result = findDanglingReexports({
      entryRel: 'dist/index.d.ts',
      source,
      files,
    });

    expect(result.total).toBe(4);
    expect(result.missing).toEqual([
      {
        specifier: './components/missing',
        expected: 'dist/components/missing.d.ts',
      },
    ]);
  });

  it('没有相对 re-export 时不报错', () => {
    const result = findDanglingReexports({
      entryRel: 'dist/index.d.ts',
      source: "export const x = 1;\nexport type { Y } from 'vuact';",
      files,
    });
    expect(result.total).toBe(0);
    expect(result.missing).toEqual([]);
  });
});
