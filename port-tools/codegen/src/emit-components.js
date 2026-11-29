import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createComponentSpecs } from './component-spec.js';

function toIdentifier(name) {
  const normalized = name
    .replace(/[^a-zA-Z0-9_$]+/g, '_')
    .replace(/^[^a-zA-Z_$]+/, '');
  return normalized || 'DefaultComponent';
}

function toFileName(name) {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
}

function toImportSource(sourcePackage, sourcePath) {
  if (sourcePath === '.') {
    return sourcePackage;
  }
  return `${sourcePackage}/${sourcePath.replace(/^\.\//, '')}`;
}

function getNamespaceExportParts(exportName) {
  if (!exportName.includes('.')) {
    return null;
  }
  const [root, ...properties] = exportName.split('.');
  if (!root || !properties.length) {
    return null;
  }
  return { root, accessPath: properties.join('.') };
}

function getR2VExports(entry) {
  return (entry.exports ?? []).filter((item) => item.handling === 'r2v');
}

function quoteKey(key) {
  return /^[A-Za-z_$][\w$]*$/.test(key) ? key : `'${key}'`;
}

function serializeValue(value, indent = 2) {
  const space = ' '.repeat(indent);
  const nextSpace = ' '.repeat(indent + 2);
  if (typeof value === 'function') {
    return value.toString();
  }
  if (typeof value === 'string') {
    return `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
  }
  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }
  if (value == null) {
    return 'null';
  }
  if (Array.isArray(value)) {
    if (!value.length) {
      return '[]';
    }
    return `[\n${value
      .map((item) => `${nextSpace}${serializeValue(item, indent + 2)}`)
      .join(',\n')}\n${space}]`;
  }
  const entries = Object.entries(value)
    .filter(([, item]) => item !== undefined)
    .sort(([a], [b]) => a.localeCompare(b));
  if (!entries.length) {
    return '{}';
  }
  return `{\n${entries
    .map(
      ([key, item]) =>
        `${nextSpace}${quoteKey(key)}: ${serializeValue(item, indent + 2)}`
    )
    .join(',\n')}\n${space}}`;
}

function hasOptions(options) {
  return (
    options &&
    (Object.keys(options.slotsTransformConfig ?? {}).length > 0 ||
      Object.keys(options.vuePropsTransformConfig ?? {}).length > 0)
  );
}

function createNamedWrapperSource({ spec }) {
  const exportName = spec.exportName;
  const componentName = spec.componentName;
  const localName = `React${toIdentifier(componentName)}`;
  const importSource = toImportSource(
    spec.source.packageName,
    spec.source.sourcePath
  );
  const optionsSource = hasOptions(spec.options)
    ? `, ${serializeValue(spec.options, 0)}`
    : '';
  const header = `// 该文件由 vuact codegen 生成。\n`;

  if (exportName === 'default') {
    return `${header}import { r2v } from 'vuact';\nimport ${localName} from '${importSource}';\n\nconst ${componentName} = r2v(${localName}${optionsSource});\n\nexport default ${componentName};\n`;
  }

  const namespaceParts = getNamespaceExportParts(exportName);
  if (namespaceParts) {
    const rootLocalName = `React${toIdentifier(namespaceParts.root)}`;
    return `${header}import { r2v } from 'vuact';\nimport { ${namespaceParts.root} as ${rootLocalName} } from '${importSource}';\n\nexport const ${componentName} = r2v(${rootLocalName}.${namespaceParts.accessPath}${optionsSource});\n`;
  }

  return `${header}import { r2v } from 'vuact';\nimport { ${exportName} as ${localName} } from '${importSource}';\n\nexport const ${componentName} = r2v(${localName}${optionsSource});\n`;
}

export async function emitComponentWrappers({
  outDir,
  sourcePackage,
  manifest,
  componentSpecs,
}) {
  const componentsDir = join(outDir, 'components');
  await mkdir(componentsDir, { recursive: true });

  const specs =
    componentSpecs ?? createComponentSpecs({ sourcePackage, manifest });
  const emitted = [];
  for (const spec of specs) {
    const componentName = spec.componentName;
    const fileName = `${toFileName(componentName)}.ts`;
    const filePath = join(componentsDir, fileName);
    await writeFile(filePath, createNamedWrapperSource({ spec }));
    emitted.push({
      filePath,
      componentName,
      isDefault: spec.isDefault,
      configSource: spec.configSource,
      ...(spec.inferred?.length ? { inferred: spec.inferred } : {}),
      ...(spec.review?.length ? { review: spec.review } : {}),
    });
  }

  return emitted;
}
