import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

function toFileName(sourcePath) {
  if (sourcePath === '.') {
    return 'index.ts';
  }
  return `${sourcePath.replace(/^\.\//, '').replace(/[^a-zA-Z0-9]+/g, '-')}.ts`;
}

function toImportSource(sourcePackage, sourcePath) {
  if (sourcePath === '.') {
    return sourcePackage;
  }
  return `${sourcePackage}/${sourcePath.replace(/^\.\//, '')}`;
}

function createReexportSource(sourcePackage, entry) {
  const importSource = toImportSource(sourcePackage, entry.sourcePath);
  const reexports = (entry.exports ?? []).filter(
    (item) => item.handling === 'reexport'
  );

  if (!reexports.length) {
    return `export * from '${importSource}';\n`;
  }

  return `${reexports
    .map((item) => {
      const exportName = item.as ? `${item.name} as ${item.as}` : item.name;
      if (item.type === 'type') {
        return `export type { ${exportName} } from '${importSource}';`;
      }
      if (item.type === 'default' || item.name === 'default') {
        return item.as
          ? `export { default as ${item.as} } from '${importSource}';`
          : `export { default } from '${importSource}';`;
      }
      if (item.type === 'namespace') {
        return `export * as ${item.as ?? item.name} from '${importSource}';`;
      }
      return `export { ${exportName} } from '${importSource}';`;
    })
    .join('\n')}\n`;
}

function createImperativeSource(sourcePackage, manifest) {
  const lines = manifest.entries
    .filter((entry) => entry.sourcePath === '.')
    .flatMap((entry) => {
      const importSource = toImportSource(sourcePackage, entry.sourcePath);
      return (entry.exports ?? [])
        .filter((item) => item.handling === 'imperative')
        .map((item) => {
          const exportName = item.as ? `${item.name} as ${item.as}` : item.name;
          if (item.type === 'type') {
            return `export type { ${exportName} } from '${importSource}';`;
          }
          if (item.type === 'default' || item.name === 'default') {
            return item.as
              ? `export { default as ${item.as} } from '${importSource}';`
              : `export { default } from '${importSource}';`;
          }
          if (item.type === 'namespace') {
            return `export * as ${item.as ?? item.name} from '${importSource}';`;
          }
          return `export { ${exportName} } from '${importSource}';`;
        });
    });
  return lines.length
    ? `${lines.join('\n')}\n`
    : `// 命令式 API 入口由后续 codegen 阶段填充。\nexport {};\n`;
}

export async function emitReexports({ outDir, sourcePackage, manifest }) {
  const reexportsDir = join(outDir, 'reexports');
  await mkdir(reexportsDir, { recursive: true });
  await writeFile(
    join(outDir, 'imperative.ts'),
    createImperativeSource(sourcePackage, manifest)
  );

  const emitted = [];
  for (const entry of manifest.entries) {
    if (
      entry.sourcePath !== '.' ||
      entry.kind === 'asset' ||
      entry.kind === 'component' ||
      entry.kind.startsWith('unsupported')
    ) {
      continue;
    }
    const fileName = toFileName(entry.sourcePath);
    const filePath = join(reexportsDir, fileName);
    await writeFile(filePath, createReexportSource(sourcePackage, entry));
    emitted.push({
      filePath,
      sourcePath: entry.sourcePath,
    });
  }

  return emitted;
}
