import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve, join } from 'node:path';
import { collectPublicExportEntries } from '../../shared/src/public-exports.js';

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

export async function createExportManifest({
  sourcePackage,
  packageRoot,
  packageJson,
  exportHints,
}) {
  const hintEntries = exportHints.entries ?? {};
  const sourceEntries = await collectPublicExportEntries({
    packageJson,
    packageRoot,
  });
  const sourcePaths = sourceEntries.map((entry) => entry.sourcePath);
  const matchedViaPatterns = new Set(
    sourceEntries.flatMap((entry) =>
      (entry.source ?? []).map((item) => item.viaPattern).filter(Boolean)
    )
  );
  const hintedOnlyEntries = Object.keys(hintEntries).filter(
    (entry) => !sourcePaths.includes(entry) && !matchedViaPatterns.has(entry)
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
