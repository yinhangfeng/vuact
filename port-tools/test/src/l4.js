import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { hasTrustedManifestSource } from '../../shared/src/public-exports.js';
import {
  assertNoIssues,
  getPublicExportPaths,
  isSupportedEntry,
  isUnsupportedKind,
  makeIssue,
  readJson,
  readPortFiles,
  resolveSourcePackageJson,
  sourcePathToEntryFile,
} from './utils.js';

async function validateManifestCoverage({ sourcePackageJson, manifest }) {
  const issues = [];
  const rawSourceExportPaths = Object.keys(
    sourcePackageJson.value.exports ?? {}
  ).filter((key) => key !== './package.json');
  const sourceExports = await getPublicExportPaths(
    sourcePackageJson.value,
    join(sourcePackageJson.path, '..')
  );
  const manifestPaths = new Set(
    manifest.entries.map((entry) => entry.sourcePath)
  );

  for (const sourcePath of sourceExports) {
    if (!manifestPaths.has(sourcePath)) {
      issues.push(makeIssue('manifest 缺少官方公开导出', sourcePath));
    }
  }

  for (const entry of manifest.entries) {
    if (
      !sourceExports.includes(entry.sourcePath) &&
      !(
        entry.sourcePath.includes('*') &&
        rawSourceExportPaths.includes(entry.sourcePath)
      ) &&
      !hasTrustedManifestSource(entry)
    ) {
      issues.push(makeIssue('manifest 额外入口缺少可信来源', entry.sourcePath));
    }
  }

  return issues;
}

function validatePackageExports({ portPackageJson, manifest, portRoot }) {
  const issues = [];
  const packageExports = portPackageJson.exports ?? {};
  const expectedTargets = new Set(
    manifest.entries
      .filter(isSupportedEntry)
      .map((entry) => entry.targetPath)
      .concat('./package.json')
  );

  for (const entry of manifest.entries) {
    if (isSupportedEntry(entry)) {
      if (!packageExports[entry.targetPath]) {
        issues.push(
          makeIssue('package.json.exports 缺少受支持入口', entry.targetPath)
        );
      }
      const entryFile = sourcePathToEntryFile(portRoot, entry.targetPath);
      if (!existsSync(entryFile)) {
        issues.push(makeIssue('src 缺少入口文件', entry.targetPath));
      }
      continue;
    }

    if (packageExports[entry.targetPath]) {
      issues.push(
        makeIssue('package.json.exports 暴露了非受支持入口', entry.targetPath)
      );
    }
  }

  for (const exposedPath of Object.keys(packageExports)) {
    if (!expectedTargets.has(exposedPath)) {
      issues.push(
        makeIssue(
          'package.json.exports 暴露了 manifest 未声明入口',
          exposedPath
        )
      );
    }
  }

  return issues;
}

/**
 * README 对 unsupported 入口的说明要求：
 *
 * - 首选逐个写出入口（或用 package exports 通配符覆盖整族，例如 `./es/*`）；
 * - 入口数量随上游版本变化、逐条枚举必然漂移时，允许「说明类别 + 指向机器可读清单」：
 *   README 里明确写了 deep import 不支持，并指向 `.vuact-port/meta.json`。
 *
 * 后者不是放宽门禁，而是把「清单」这件事交给 codegen 产物，避免手写清单与真实导出面脱节。
 */
const UNSUPPORTED_MANIFEST_POINTER = '.vuact-port/meta.json';

function validateUnsupported({ manifest, readme }) {
  const issues = [];
  const undocumented = [];
  for (const entry of manifest.entries.filter((item) =>
    isUnsupportedKind(item.kind)
  )) {
    const unsupported = entry.unsupported;
    if (!entry.reason) {
      issues.push(
        makeIssue('unsupported 缺少 manifest reason', entry.sourcePath)
      );
    }
    if (!unsupported?.kind || !unsupported.reason || !unsupported.since) {
      issues.push(
        makeIssue('unsupported 缺少 kind/reason/since', entry.sourcePath)
      );
    }
    if (unsupported?.kind === 'temporary' && !unsupported.issue) {
      issues.push(
        makeIssue(
          'unsupported-temporary 缺少 issue 或 TODO 引用',
          entry.sourcePath
        )
      );
    }
    const viaPattern = (entry.source ?? []).find(
      (item) => item.viaPattern
    )?.viaPattern;
    if (!readme.includes(entry.sourcePath) && !readme.includes(viaPattern)) {
      undocumented.push(entry.sourcePath);
    }
  }
  if (undocumented.length > 0) {
    const explainedByCategory =
      readme.includes('deep import') &&
      readme.includes(UNSUPPORTED_MANIFEST_POINTER);
    if (!explainedByCategory) {
      const sample = undocumented.slice(0, 3).join('、');
      issues.push(
        makeIssue(
          `README 未说明 ${undocumented.length} 个 unsupported 入口（如 ${sample}${
            undocumented.length > 3 ? ' 等' : ''
          }）：要么逐个写出入口，要么说明 deep import 不支持并指向 ${UNSUPPORTED_MANIFEST_POINTER}`,
          '.vuact-port/export-manifest.json'
        )
      );
    }
  }
  return issues;
}

async function readKnownDiffs(portRoot) {
  const filePath = join(portRoot, '.vuact-port/known-diffs.json');
  if (!existsSync(filePath)) {
    return [];
  }
  const value = await readJson(filePath);
  return Array.isArray(value) ? value : (value.items ?? []);
}

function validateKnownDiffs({ knownDiffs, readme }) {
  const issues = [];
  for (const diff of knownDiffs) {
    if (!['temporary', 'by-design'].includes(diff.kind)) {
      issues.push(makeIssue('known-diff kind 非法', diff.scope ?? 'unknown'));
    }
    if (!diff.scope || !diff.reason || !diff.impact || !diff.since) {
      issues.push(
        makeIssue(
          'known-diff 缺少 scope/reason/impact/since',
          diff.scope ?? 'unknown'
        )
      );
    }
    if (diff.kind === 'temporary' && !diff.issue) {
      issues.push(
        makeIssue('known-diff-temporary 缺少 issue 或 TODO 引用', diff.scope)
      );
    }
    if (diff.kind === 'by-design' && !readme.includes(diff.impact)) {
      issues.push(makeIssue('README 未说明 known-diff 用户影响', diff.scope));
    }
  }
  return issues;
}

function validateReleaseMode({ manifest, knownDiffs, mode }) {
  if (mode !== 'ga') {
    return [];
  }
  const issues = [];
  for (const entry of manifest.entries.filter(
    (item) => item.kind === 'unsupported-temporary'
  )) {
    issues.push(
      makeIssue('GA 模式不允许 unsupported-temporary', entry.sourcePath)
    );
  }
  for (const diff of knownDiffs.filter((item) => item.kind === 'temporary')) {
    issues.push(makeIssue('GA 模式不允许 known-diff-temporary', diff.scope));
  }
  return issues;
}

async function writeCoverageReport({ portRoot, manifest, knownDiffs }) {
  const unsupportedEntries = manifest.entries.filter((entry) =>
    isUnsupportedKind(entry.kind)
  );
  const supportedEntries = manifest.entries.filter(isSupportedEntry);
  const report = [
    '# Vuact Port 覆盖率报告',
    '',
    `- 总公开入口数：${manifest.entries.length}`,
    `- 已支持入口数：${supportedEntries.length}`,
    `- unsupported 项数：${unsupportedEntries.length}`,
    `- known-diff 项数：${knownDiffs.length}`,
    `- temporary 阻塞项数：${
      manifest.entries.filter((entry) => entry.kind === 'unsupported-temporary')
        .length + knownDiffs.filter((item) => item.kind === 'temporary').length
    }`,
    '',
    '## Unsupported',
    '',
    ...unsupportedEntries.map(
      (entry) => `- ${entry.sourcePath}: ${entry.reason}`
    ),
    '',
    '## Known Diff',
    '',
    ...(knownDiffs.length
      ? knownDiffs.map(
          (item) => `- ${item.scope}: ${item.reason}；影响：${item.impact}`
        )
      : ['- 无']),
    '',
  ].join('\n');

  const reportPath = join(portRoot, '.vuact-port/coverage-report.md');
  await writeFile(reportPath, report);
  return reportPath;
}

export async function runL4({ portRoot, mode = 'beta' }) {
  const { packageJson, manifest, readme } = await readPortFiles(portRoot);
  const sourcePackageJson = resolveSourcePackageJson(
    manifest.sourcePackage,
    portRoot
  );
  const knownDiffs = await readKnownDiffs(portRoot);
  const issues = [
    ...(await validateManifestCoverage({ sourcePackageJson, manifest })),
    ...validatePackageExports({
      portPackageJson: packageJson,
      manifest,
      portRoot,
    }),
    ...validateUnsupported({ manifest, readme }),
    ...validateKnownDiffs({ knownDiffs, readme }),
    ...validateReleaseMode({ manifest, knownDiffs, mode }),
  ];
  const reportPath = await writeCoverageReport({
    portRoot,
    manifest,
    knownDiffs,
  });

  assertNoIssues('L4 覆盖率/完整性校验', issues);
  return {
    name: 'L4',
    passed: true,
    reportPath,
    entries: manifest.entries.length,
    knownDiffs: knownDiffs.length,
    mode,
  };
}
