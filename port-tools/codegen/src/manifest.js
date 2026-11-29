import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve, join } from 'node:path';

const require = createRequire(import.meta.url);
const ASSET_RE = /\.(css|less|scss|sass|styl|svg|png|jpg|jpeg|gif|webp)$/;
const DEFAULT_UNSUPPORTED_REASON =
  '当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。';

export async function resolvePackageJson(sourcePackage, cwd = process.cwd()) {
  const sourcePath = resolve(cwd, sourcePackage);
  if (existsSync(join(sourcePath, 'package.json'))) {
    const packageJsonPath = join(sourcePath, 'package.json');
    return {
      path: packageJsonPath,
      value: JSON.parse(await readFile(packageJsonPath, 'utf8')),
    };
  }

  let packageJsonPath;
  try {
    packageJsonPath = require.resolve(`${sourcePackage}/package.json`, {
      paths: [cwd],
    });
  } catch {
    let currentDir = dirname(require.resolve(sourcePackage, { paths: [cwd] }));
    while (currentDir !== dirname(currentDir)) {
      const candidate = join(currentDir, 'package.json');
      if (existsSync(candidate)) {
        packageJsonPath = candidate;
        break;
      }
      currentDir = dirname(currentDir);
    }
  }
  if (!packageJsonPath) {
    throw new Error(`无法解析 ${sourcePackage} 的 package.json`);
  }
  return {
    path: packageJsonPath,
    value: JSON.parse(await readFile(packageJsonPath, 'utf8')),
  };
}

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

function isUnsupportedKind(kind) {
  return (
    kind === 'unsupported' ||
    kind === 'unsupported-temporary' ||
    kind === 'unsupported-by-design'
  );
}

function classifyEntry(sourcePath, hint) {
  if (
    hint?.kind &&
    (sourcePath === '.' ||
      hint.kind === 'asset' ||
      isUnsupportedKind(hint.kind))
  ) {
    return hint.kind;
  }
  if (ASSET_RE.test(sourcePath)) {
    return 'asset';
  }
  if (sourcePath === '.') {
    return 'mixed';
  }
  return 'unsupported-temporary';
}

function toTargetPath(sourcePath) {
  if (sourcePath === '.') {
    return '.';
  }
  return sourcePath;
}

function getConditionKeys(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return [];
  }
  return Object.keys(value).sort();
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

async function expandPatternEntry({ sourcePath, exportValue, packageRoot }) {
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
        match[1].replace(/\.(d\.)?[cm]?tsx?$/i, '').replace(/\.[^.]+$/g, '')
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

async function collectExportEntries({ packageJson, packageRoot }) {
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
            fields: ['types', 'module', 'main', 'files'].filter(
              (field) => packageJson[field]
            ),
          },
        ],
      },
    ];
  }

  const entries = [];
  for (const [sourcePath, exportValue] of Object.entries(exportsField)) {
    if (sourcePath === './package.json') {
      continue;
    }
    if (sourcePath.includes('*')) {
      entries.push(
        ...(await expandPatternEntry({ sourcePath, exportValue, packageRoot }))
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

export async function createExportManifest({
  sourcePackage,
  packageRoot,
  packageJson,
  exportHints,
}) {
  const hintEntries = exportHints.entries ?? {};
  const sourceEntries = await collectExportEntries({
    packageJson,
    packageRoot,
  });
  const sourcePaths = sourceEntries.map((entry) => entry.sourcePath);
  const hintedOnlyEntries = Object.keys(hintEntries).filter(
    (entry) => !sourcePaths.includes(entry)
  );

  function findHint(entry) {
    const exactHint = hintEntries[entry.sourcePath];
    if (exactHint) {
      return { hint: exactHint, hintPath: entry.sourcePath };
    }
    const viaPattern = (entry.source ?? []).find(
      (item) => item.viaPattern
    )?.viaPattern;
    if (viaPattern && hintEntries[viaPattern]) {
      return { hint: hintEntries[viaPattern], hintPath: viaPattern };
    }
    return { hint: {}, hintPath: undefined };
  }

  const entries = [
    ...sourceEntries,
    ...hintedOnlyEntries.map((sourcePath) => ({
      sourcePath,
      source: [{ kind: 'manual-hint' }],
    })),
  ]
    .map((entry) => {
      const { hint, hintPath } = findHint(entry);
      const kind = classifyEntry(entry.sourcePath, hint);
      const inheritedManualHint =
        hintPath &&
        !(entry.source ?? []).some((item) => item.kind === 'manual-hint');
      return {
        sourcePath: entry.sourcePath,
        targetPath: hint.targetPath ?? toTargetPath(entry.sourcePath),
        kind,
        exports: isUnsupportedKind(kind) ? [] : (hint.exports ?? []),
        source: [
          ...(entry.source ?? []),
          ...(inheritedManualHint
            ? [
                {
                  kind: 'manual-hint',
                  ...(hintPath !== entry.sourcePath
                    ? { viaPattern: hintPath }
                    : {}),
                },
              ]
            : []),
        ],
        ...(hint.reason || isUnsupportedKind(kind)
          ? { reason: hint.reason ?? DEFAULT_UNSUPPORTED_REASON }
          : {}),
        ...(hint.unsupported || isUnsupportedKind(kind)
          ? {
              unsupported: hint.unsupported ?? {
                kind: 'temporary',
                reason: DEFAULT_UNSUPPORTED_REASON,
                since: '0.0.0',
                issue: 'TODO(vuact-port-deep-import)',
              },
            }
          : {}),
      };
    })
    .sort((a, b) => a.sourcePath.localeCompare(b.sourcePath));

  return {
    sourcePackage,
    sourceVersion: packageJson.version ?? '0.0.0',
    schemaVersion: 2,
    entries,
  };
}

export async function writeExportManifest(manifestPath, manifest) {
  await mkdir(dirname(manifestPath), { recursive: true });
  await writeFile(
    resolve(manifestPath),
    `${JSON.stringify(manifest, null, 2)}\n`
  );
}
