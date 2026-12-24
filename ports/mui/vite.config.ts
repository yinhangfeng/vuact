import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { createPortableDtsPlugin } from '../../port-tools/shared/src/portable-dts';

const packageRoot = dirname(fileURLToPath(import.meta.url));
const internalEntryFiles = new Set(['hints.ts', 'imperative.ts']);

function readPackageJson(root: string) {
  return JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
}

function isPublishEntry(srcRoot: string, filePath: string) {
  const relativePath = relative(srcRoot, filePath).replace(/\\/g, '/');

  return (
    relativePath.endsWith('.ts') &&
    !relativePath.endsWith('.d.ts') &&
    !internalEntryFiles.has(relativePath)
  );
}

function sourcePathToEntry(sourcePath: string) {
  return sourcePath === '.' ? 'index' : sourcePath.replace(/^\.\//, '');
}

export function discoverPortEntries(root = packageRoot) {
  const srcRoot = join(root, 'src');
  const packageJson = readPackageJson(root);
  const exportKeys = Object.keys(packageJson.exports ?? { '.': {} }).filter(
    (sourcePath) => sourcePath !== './package.json'
  );
  const entries = Object.fromEntries(
    exportKeys
      .map((sourcePath) => {
        const entryName = sourcePathToEntry(sourcePath);
        const filePath = join(srcRoot, `${entryName}.ts`);
        return { entryName, filePath };
      })
      .filter(
        ({ filePath }) =>
          existsSync(filePath) && isPublishEntry(srcRoot, filePath)
      )
      .map(({ entryName, filePath }) => [
        entryName,
        `./${relative(root, filePath).replace(/\\/g, '/')}`,
      ])
      .sort(([left], [right]) => left.localeCompare(right))
  );

  return entries;
}

function createExternalMatcher(root: string) {
  const packageJson = readPackageJson(root);
  const externalPackages = new Set([
    ...Object.keys(packageJson.dependencies ?? {}),
    ...Object.keys(packageJson.peerDependencies ?? {}),
  ]);

  return (id: string) =>
    externalPackages.has(id) ||
    [...externalPackages].some((pkg) => id.startsWith(`${pkg}/`));
}

export default defineConfig({
  // `public/` 只服务 Storybook（`.storybook/main.ts` 用 staticDirs 直接读盘），
  // 库构建不应该把示例图片拷进 dist。
  publicDir: false,
  build: {
    target: 'es2020',
    outDir: 'dist',
    lib: {
      entry: discoverPortEntries(),
      formats: ['es'],
      fileName: '[name]',
    },
    rollupOptions: {
      external: createExternalMatcher(packageRoot),
    },
    minify: false,
    emptyOutDir: true,
  },
  plugins: [createPortableDtsPlugin({ root: packageRoot })],
});
