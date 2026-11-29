import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';

const CODEGEN_HEADER = '该文件由 vuact codegen 生成';
const INTERNAL_ENTRY_DIRS = new Set(['components', 'overrides', 'reexports']);
const INTERNAL_ENTRY_FILES = new Set(['hints.ts', 'imperative.ts']);

function toRelativeImport(fromDir, filePath) {
  const rel = relative(fromDir, filePath)
    .replace(/\\/g, '/')
    .replace(/\.ts$/, '');
  return rel.startsWith('.') ? rel : `./${rel}`;
}

function isSupportedEntry(entry) {
  return (
    entry.kind !== 'asset' &&
    entry.kind !== 'unsupported' &&
    entry.kind !== 'unsupported-temporary' &&
    entry.kind !== 'unsupported-by-design'
  );
}

async function listEntryFiles(dir, outDir) {
  if (!existsSync(dir)) {
    return [];
  }
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map(async (entry) => {
      const filePath = join(dir, entry.name);
      const relativePath = relative(outDir, filePath).replace(/\\/g, '/');
      const [firstSegment] = relativePath.split('/');
      if (entry.isDirectory()) {
        if (INTERNAL_ENTRY_DIRS.has(firstSegment)) {
          return [];
        }
        return listEntryFiles(filePath, outDir);
      }
      if (
        !entry.isFile() ||
        !relativePath.endsWith('.ts') ||
        relativePath.endsWith('.d.ts') ||
        INTERNAL_ENTRY_FILES.has(relativePath)
      ) {
        return [];
      }
      return [filePath];
    })
  );
  return files.flat();
}

async function cleanupStaleGeneratedEntries(outDir, desiredEntryPaths) {
  const desired = new Set(desiredEntryPaths);
  for (const filePath of await listEntryFiles(outDir, outDir)) {
    if (desired.has(filePath)) {
      continue;
    }
    const source = await readFile(filePath, 'utf8');
    if (source.includes(CODEGEN_HEADER)) {
      await rm(filePath, { force: true });
    }
  }
}

export async function emitMainEntry({ outDir, components, reexports }) {
  const desiredEntryPaths = [join(outDir, 'index.ts')];
  const lines = [
    '// 该文件由 vuact codegen 生成。',
    ...components.map((item) => {
      const importPath = toRelativeImport(outDir, item.filePath);
      return item.isDefault
        ? `export { default as ${item.componentName} } from '${importPath}';`
        : `export { ${item.componentName} } from '${importPath}';`;
    }),
    ...reexports
      .filter((item) => item.sourcePath === '.')
      .map(
        (item) => `export * from '${toRelativeImport(outDir, item.filePath)}';`
      ),
    `export * from './imperative';`,
    '',
  ];
  await writeFile(join(outDir, 'index.ts'), lines.join('\n'));

  for (const item of reexports.filter((entry) => entry.sourcePath !== '.')) {
    const targetPath = item.sourcePath.replace(/^\.\//, '');
    const entryPath = join(outDir, `${targetPath}.ts`);
    desiredEntryPaths.push(entryPath);
    await mkdir(dirname(entryPath), { recursive: true });
    await writeFile(
      entryPath,
      `// 该文件由 vuact codegen 生成。\nexport * from '${toRelativeImport(dirname(entryPath), item.filePath)}';\n`
    );
  }
  await cleanupStaleGeneratedEntries(outDir, desiredEntryPaths);
}

export async function updatePackageExports({ packageRoot, manifest }) {
  const packageJsonPath = join(packageRoot, 'package.json');
  if (!existsSync(packageJsonPath)) {
    return false;
  }

  const packageJson = JSON.parse(await readFile(packageJsonPath, 'utf8'));
  const exportsMap = {
    './package.json': './package.json',
  };

  for (const entry of manifest.entries.filter(
    (entry) => isSupportedEntry(entry) && entry.targetPath === '.'
  )) {
    const target = entry.targetPath === '.' ? '.' : entry.targetPath;
    const distPath = target === '.' ? 'index' : target.replace(/^\.\//, '');
    exportsMap[target] = {
      types: `./dist/${distPath}.d.ts`,
      import: `./dist/${distPath}.js`,
    };
  }

  const assetEntries = manifest.entries.filter(
    (entry) => entry.kind === 'asset'
  );
  packageJson.sideEffects = assetEntries.length
    ? assetEntries.map((entry) => entry.targetPath.replace(/^\.\//, './dist/'))
    : false;
  packageJson.exports = exportsMap;
  await writeFile(packageJsonPath, `${JSON.stringify(packageJson, null, 2)}\n`);
  return true;
}
