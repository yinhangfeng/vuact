import { existsSync } from 'node:fs';
import { readdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const ASSET_RE = /\.(css|less|scss|sass|styl|svg|png|jpg|jpeg|gif|webp)$/;
const CODE_ENTRY_RE = /\.(d\.)?[cm]?[jt]sx?$/i;
const IGNORED_LAYOUT_RE =
  /(?:^|\/)(?:README|CHANGELOG|LICENSE)(?:\.[^/]*)?$|\.map$|\.LICENSE(?:\.txt)?$|(?:^|[.-])(?:test|spec)\.[cm]?[jt]sx?$/i;
const TRADITIONAL_LAYOUT_DIRS = new Set(['es', 'lib', 'locale', 'dist']);

async function listFiles(rootDir) {
  if (!rootDir || !existsSync(rootDir)) {
    return [];
  }
  const entries = await readdir(rootDir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map(async (entry) => {
      const filePath = join(rootDir, entry.name);
      if (entry.isDirectory()) {
        return listFiles(filePath);
      }
      return filePath;
    })
  );
  return files.flat();
}

function collectLeafTargets(value) {
  if (typeof value === 'string') {
    return [value];
  }
  if (Array.isArray(value)) {
    return value.flatMap((item) => collectLeafTargets(item));
  }
  if (value && typeof value === 'object') {
    return Object.values(value).flatMap((item) => collectLeafTargets(item));
  }
  return [];
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getConditionKeys(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return [];
  }
  return Object.keys(value).sort();
}

function normalizeCodePath(value) {
  return value.replace(CODE_ENTRY_RE, '').replace(/\/index$/i, '');
}

function normalizeLayoutSourcePath(relativePath) {
  if (IGNORED_LAYOUT_RE.test(relativePath)) {
    return undefined;
  }
  if (ASSET_RE.test(relativePath)) {
    return `./${relativePath}`;
  }
  if (CODE_ENTRY_RE.test(relativePath)) {
    return `./${normalizeCodePath(relativePath)}`;
  }
  return undefined;
}

async function listPatternMatches(baseDir, prefix, suffix, packageRoot) {
  if (!existsSync(baseDir)) {
    return [];
  }
  if (!suffix) {
    const entries = await readdir(baseDir, { withFileTypes: true });
    return entries.map(
      (entry) =>
        `./${join(prefix.replace(/^\.\//, ''), entry.name).replace(/\\/g, '/')}`
    );
  }
  const files = await listFiles(baseDir);
  return files.map(
    (filePath) =>
      `./${filePath.slice(packageRoot.length + 1).replace(/\\/g, '/')}`
  );
}

export async function expandPackageExportPattern({
  sourcePath,
  exportValue,
  packageRoot,
}) {
  const targets = collectLeafTargets(exportValue).filter((item) =>
    item.includes('*')
  );
  if (!targets.length || !packageRoot) {
    return [
      {
        sourcePath,
        source: [
          {
            kind: 'package-exports',
            conditions: getConditionKeys(exportValue),
            viaPattern: sourcePath,
          },
        ],
      },
    ];
  }

  const expanded = new Map();
  for (const target of targets) {
    const [prefix, suffix] = target.split('*');
    const baseDir = resolve(packageRoot, prefix.replace(/^\.\//, ''));
    const files = await listPatternMatches(
      baseDir,
      prefix,
      suffix,
      packageRoot
    );
    const matcher = new RegExp(
      `^${escapeRegExp(prefix)}([^/]+?)${escapeRegExp(suffix)}$`
    );
    for (const filePath of files) {
      const match = filePath.match(matcher);
      if (!match) {
        continue;
      }
      const resolvedSourcePath = sourcePath.replace(
        '*',
        match[1].replace(CODE_ENTRY_RE, '').replace(/\.[^.]+$/g, '')
      );
      if (!expanded.has(resolvedSourcePath)) {
        expanded.set(resolvedSourcePath, {
          sourcePath: resolvedSourcePath,
          source: [
            {
              kind: 'package-exports',
              conditions: getConditionKeys(exportValue),
              viaPattern: sourcePath,
            },
          ],
        });
      }
    }
  }

  return expanded.size
    ? [...expanded.values()].sort((a, b) =>
        a.sourcePath.localeCompare(b.sourcePath)
      )
    : [
        {
          sourcePath,
          source: [
            {
              kind: 'package-exports',
              conditions: getConditionKeys(exportValue),
              viaPattern: sourcePath,
              unresolvedPattern: true,
            },
          ],
        },
      ];
}

function getPublishedLayoutDirs(packageJson, packageRoot) {
  const files = Array.isArray(packageJson.files) ? packageJson.files : [];
  return files
    .map((item) => item.replace(/^\.\//, '').split('/')[0])
    .filter((item) => TRADITIONAL_LAYOUT_DIRS.has(item))
    .filter((item, index, array) => array.indexOf(item) === index)
    .filter((item) => existsSync(join(packageRoot, item)));
}

async function hasDirectoryIndex(dirPath) {
  if (!existsSync(dirPath)) {
    return false;
  }
  const entries = await readdir(dirPath, { withFileTypes: true });
  return entries.some(
    (entry) =>
      entry.isFile() &&
      /^index\./i.test(entry.name) &&
      CODE_ENTRY_RE.test(entry.name)
  );
}

async function collectSourceLayoutEntries({ packageJson, packageRoot }) {
  if (!packageRoot) {
    return [];
  }
  const entries = new Map();
  for (const dir of getPublishedLayoutDirs(packageJson, packageRoot)) {
    const dirPath = join(packageRoot, dir);
    const children = await readdir(dirPath, { withFileTypes: true });
    for (const child of children) {
      const relativePath = `${dir}/${child.name}`.replace(/\\/g, '/');
      let sourcePath;
      if (child.isDirectory()) {
        sourcePath = (await hasDirectoryIndex(join(dirPath, child.name)))
          ? `./${relativePath}`
          : undefined;
      } else {
        sourcePath = normalizeLayoutSourcePath(relativePath);
      }
      if (!sourcePath || sourcePath === `./${dir}`) {
        continue;
      }
      if (!entries.has(sourcePath)) {
        entries.set(sourcePath, {
          sourcePath,
          source: [
            {
              kind: 'source-layout',
              viaPattern: `./${dir}/*`,
            },
          ],
        });
      }
    }
  }
  return [...entries.values()].sort((a, b) =>
    a.sourcePath.localeCompare(b.sourcePath)
  );
}

export async function collectPublicExportEntries({ packageJson, packageRoot }) {
  const exportsField = packageJson.exports;
  if (
    !exportsField ||
    typeof exportsField === 'string' ||
    Array.isArray(exportsField)
  ) {
    return [
      {
        sourcePath: '.',
        source: [
          {
            kind: 'fallback-entry',
            fields: ['types', 'typings', 'module', 'main', 'files'].filter(
              (field) => packageJson[field]
            ),
          },
        ],
      },
      ...(await collectSourceLayoutEntries({ packageJson, packageRoot })),
    ];
  }

  const entries = [];
  for (const [sourcePath, exportValue] of Object.entries(exportsField)) {
    if (sourcePath === './package.json') {
      continue;
    }
    if (sourcePath.includes('*')) {
      entries.push(
        ...(await expandPackageExportPattern({
          sourcePath,
          exportValue,
          packageRoot,
        }))
      );
      continue;
    }
    entries.push({
      sourcePath,
      source: [
        {
          kind: 'package-exports',
          conditions: getConditionKeys(exportValue),
        },
      ],
    });
  }
  return entries.sort((a, b) => a.sourcePath.localeCompare(b.sourcePath));
}

export async function getPublicExportPaths(packageJson, packageRoot) {
  const entries = await collectPublicExportEntries({
    packageJson,
    packageRoot,
  });
  return entries.map((entry) => entry.sourcePath);
}

export function hasTrustedManifestSource(entry) {
  return (entry.source ?? []).some((item) =>
    ['package-exports', 'source-layout', 'fallback-entry'].includes(item.kind)
  );
}
