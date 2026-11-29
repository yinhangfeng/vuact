import { mkdirSync, writeFileSync } from 'fs';
import { dirname, extname, resolve } from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { inventoryDirectory } from './inventory.js';
import {
  REACT_18_CASE_OVERRIDES,
  REACT_18_FILE_EXCLUSIONS,
  REACT_18_SOURCE_GROUPS,
} from './manifest.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '../..');

function normalizeFile(file) {
  return file.slice(0, -extname(file).length);
}

function matchesCase(entry, upstreamFile, testCase) {
  if (entry.upstream !== upstreamFile) return false;
  if (entry.upstreamLine && entry.upstreamLine !== testCase.line) return false;
  if (!entry.caseNames) return true;
  return (
    entry.caseNames.includes(testCase.fullName) ||
    entry.caseNames.includes(testCase.title)
  );
}

function overrideFor(caseOverrides, upstreamFile, testCase) {
  return caseOverrides.find((entry) =>
    matchesCase(entry, upstreamFile, testCase)
  );
}

export function auditReact18Alignment({
  groups,
  fileExclusions = [],
  caseOverrides = [],
}) {
  const files = [];
  const cases = [];
  const invalidRegistrations = [];
  const dynamicCases = [];
  let upstreamFiles = 0;
  let localFiles = 0;

  for (const group of groups) {
    const upstreamInventory = inventoryDirectory(group.upstreamDirectory);
    const localInventory = inventoryDirectory(group.localDirectory);
    upstreamFiles += upstreamInventory.length;
    localFiles += localInventory.length;

    const localByStem = new Map(
      localInventory.map((file) => [normalizeFile(file.file), file])
    );
    const upstreamByStem = new Map(
      upstreamInventory.map((file) => [normalizeFile(file.file), file])
    );
    const matchedLocalCasesByFile = new Map();

    for (const localFile of localInventory) {
      for (const invalid of localFile.invalidRegistrations) {
        invalidRegistrations.push({
          ...invalid,
          local: `${group.localDirectory}/${localFile.file}`.replaceAll(
            '\\',
            '/'
          ),
        });
      }
      for (const dynamicCase of localFile.dynamicCases) {
        dynamicCases.push({
          ...dynamicCase,
          side: 'local',
          file: `${group.localDirectory}/${localFile.file}`.replaceAll(
            '\\',
            '/'
          ),
        });
      }
    }

    for (const upstreamFile of upstreamInventory) {
      const upstream = `${group.upstreamPackage}/${upstreamFile.file}`;
      const localFile = localByStem.get(normalizeFile(upstreamFile.file));
      const matchedLocalCases = new Set();
      if (localFile) {
        matchedLocalCasesByFile.set(localFile, matchedLocalCases);
      }
      const localCasesByName = new Map();
      for (const localCase of localFile?.cases ?? []) {
        const sameName = localCasesByName.get(localCase.fullName) ?? [];
        sameName.push(localCase);
        localCasesByName.set(localCase.fullName, sameName);
      }
      const local = localFile
        ? `${group.localDirectory}/${localFile.file}`.replaceAll('\\', '/')
        : null;
      const fileExclusion = fileExclusions.find(
        (entry) => entry.upstream === upstream && !entry.caseNames
      );
      files.push({
        upstream,
        local,
        status: local ? 'mapped' : (fileExclusion?.status ?? 'unclassified'),
        reason: fileExclusion?.reason ?? '',
      });

      for (const upstreamCase of upstreamFile.cases) {
        const override = overrideFor(caseOverrides, upstream, upstreamCase);
        const exclusion = fileExclusions.find((entry) =>
          matchesCase(entry, upstream, upstreamCase)
        );
        const localCase = localCasesByName
          .get(override?.localCaseName ?? upstreamCase.fullName)
          ?.find((candidate) => !matchedLocalCases.has(candidate));
        if (localCase) matchedLocalCases.add(localCase);
        let status;
        let reason = '';
        if (override?.status) {
          status = override.status;
          reason = override.reason ?? '';
        } else if (exclusion && !localCase) {
          status = exclusion.status ?? 'excluded';
          reason = exclusion.reason;
        } else if (localCase) {
          status = exclusion?.status ?? 'mapped';
          reason = exclusion?.reason ?? '';
        } else {
          status = 'unclassified';
        }
        cases.push({
          upstream,
          upstreamCase: upstreamCase.fullName,
          upstreamLine: upstreamCase.line,
          local,
          localCase: localCase?.fullName ?? null,
          localLine: localCase?.line ?? null,
          registration: localCase?.registration ?? null,
          status,
          reason,
          structuralStatus: localCase ? 'mapped' : status,
        });
      }
    }

    for (const localFile of localInventory) {
      const upstreamFile = upstreamByStem.get(normalizeFile(localFile.file));
      if (!upstreamFile) continue;
      const matchedLocalCases =
        matchedLocalCasesByFile.get(localFile) ?? new Set();
      for (const localCase of localFile.cases) {
        if (!matchedLocalCases.has(localCase)) {
          cases.push({
            upstream: `${group.upstreamPackage}/${upstreamFile.file}`,
            upstreamCase: null,
            upstreamLine: null,
            local: `${group.localDirectory}/${localFile.file}`.replaceAll(
              '\\',
              '/'
            ),
            localCase: localCase.fullName,
            localLine: localCase.line,
            registration: localCase.registration,
            status: 'local-extra',
            reason: '',
          });
        }
      }
    }
  }

  const count = (status) =>
    cases.filter((testCase) => testCase.status === status).length;
  const mappedCases = cases.filter(
    (testCase) => testCase.structuralStatus === 'mapped'
  ).length;
  const excludedCases = cases.filter((testCase) =>
    [
      'excluded',
      'architecture-divergence',
      'harness-blocked',
      'deprecated-or-internal',
    ].includes(testCase.status)
  ).length;
  const unclassifiedCases = count('unclassified');
  const unclassifiedFiles = files.filter(
    (file) => file.status === 'unclassified'
  ).length;
  const summary = {
    upstreamFiles,
    localFiles,
    upstreamCases: cases.filter((testCase) => testCase.upstreamCase).length,
    mappedCases,
    excludedCases,
    unclassifiedCases,
    localExtraCases: count('local-extra'),
    unclassifiedFiles,
    invalidRegistrations: invalidRegistrations.length,
    dynamicCases: dynamicCases.length,
  };

  return {
    files,
    cases,
    invalidRegistrations,
    dynamicCases,
    summary,
    complete:
      unclassifiedCases === 0 &&
      unclassifiedFiles === 0 &&
      invalidRegistrations.length === 0 &&
      summary.localExtraCases === 0,
  };
}

function isMain(moduleUrl, entryPoint) {
  return Boolean(
    entryPoint &&
    fileURLToPath(moduleUrl) === fileURLToPath(pathToFileURL(entryPoint))
  );
}

if (isMain(import.meta.url, process.argv[1])) {
  const stagingRoot = resolve(root, 'scripts/temp/react-18-selected');
  const result = auditReact18Alignment({
    groups: REACT_18_SOURCE_GROUPS.map((group) => ({
      ...group,
      upstreamDirectory: resolve(stagingRoot, group.stagingDirectory),
      localDirectory: resolve(root, group.localDirectory),
    })),
    fileExclusions: REACT_18_FILE_EXCLUSIONS,
    caseOverrides: REACT_18_CASE_OVERRIDES,
  });
  const output = resolve(root, 'scripts/temp/react-18-audit.json');
  mkdirSync(dirname(output), { recursive: true });
  writeFileSync(output, `${JSON.stringify(result, null, 2)}\n`);
  console.log(JSON.stringify(result.summary, null, 2));
  console.log(`React 18 audit written to ${output}`);
  if (!result.complete) process.exitCode = 1;
}
