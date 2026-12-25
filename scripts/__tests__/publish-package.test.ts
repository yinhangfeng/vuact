import { describe, expect, it } from 'vitest';
import { applyPublishConfig } from '../release/publish-package.mjs';

/**
 * npm publish 不会把 publishConfig.exports/main 搬到顶层（pnpm 才会）。0.3.0
 * 就是因此把 `./src/*.ts` 入口发到了 npm 上，而 files 里只有 dist，消费者
 * `import 'vuact/setup-scheduler'` 直接解析失败。这里锁住搬运行为。
 */
describe('applyPublishConfig', () => {
  it('把 publishConfig 的入口字段覆盖到顶层，并返回被覆盖的字段', () => {
    const manifest: Record<string, unknown> = {
      name: 'vuact',
      version: '0.3.1',
      main: './src/index.ts',
      exports: { '.': { import: './src/index.ts' } },
      files: ['dist'],
      publishConfig: {
        main: './dist/index.js',
        exports: {
          '.': {
            types: './dist/index.d.ts',
            import: './dist/index.js',
          },
        },
      },
    };

    const applied = applyPublishConfig(manifest);

    expect(applied).toEqual(['main', 'exports']);
    expect(manifest.main).toBe('./dist/index.js');
    expect(manifest.exports).toEqual({
      '.': { types: './dist/index.d.ts', import: './dist/index.js' },
    });
    // 未声明的字段保持原样
    expect(manifest.files).toEqual(['dist']);
  });

  it('没有 publishConfig 时不做任何改动', () => {
    const manifest: Record<string, unknown> = {
      main: './dist/index.js',
      exports: { '.': { import: './dist/index.js' } },
    };
    const before = structuredClone(manifest);

    expect(applyPublishConfig(manifest)).toEqual([]);
    expect(manifest).toEqual(before);
  });

  it('publishConfig 只声明 registry/tag 时不覆盖入口字段', () => {
    const manifest: Record<string, unknown> = {
      main: './src/index.ts',
      publishConfig: { registry: 'https://registry.npmjs.org', tag: 'next' },
    };

    expect(applyPublishConfig(manifest)).toEqual([]);
    expect(manifest.main).toBe('./src/index.ts');
  });

  it('覆盖 types / module / bin 这类入口字段', () => {
    const manifest: Record<string, unknown> = {
      types: './src/index.ts',
      module: './src/index.ts',
      bin: { vuact: './src/cli.ts' },
      publishConfig: {
        types: './dist/index.d.ts',
        module: './dist/index.js',
        bin: { vuact: './dist/cli.js' },
      },
    };

    expect(applyPublishConfig(manifest)).toEqual(['module', 'types', 'bin']);
    expect(manifest.types).toBe('./dist/index.d.ts');
    expect(manifest.module).toBe('./dist/index.js');
    expect(manifest.bin).toEqual({ vuact: './dist/cli.js' });
  });
});
