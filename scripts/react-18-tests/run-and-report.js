import { execFileSync, spawnSync } from 'child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'fs';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';
import { copySelectedReact18Sources } from '../sync-react-tests.js';
import { auditReact18Alignment } from './audit.js';
import {
  REACT_18_BASELINE,
  REACT_18_CASE_OVERRIDES,
  REACT_18_FILE_EXCLUSIONS,
  REACT_18_PRE_AUDIT_RESULTS,
  REACT_18_SOURCE_GROUPS,
} from './manifest.js';
import { renderReact18Report, resolveReact18ReportExitCode } from './report.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const stagingRoot = resolve(root, 'scripts/temp/react-18-selected');
const checkoutRoot = resolve(root, 'scripts/temp/react-18');
const auditPath = resolve(root, 'scripts/temp/react-18-audit.json');
const resultsPath = resolve(root, 'scripts/temp/react-18-results.json');
const reportPath = resolve(root, 'docs/react-18-upstream-test-report.md');
mkdirSync(dirname(resultsPath), { recursive: true });

const actualCommit = execFileSync('git', ['rev-parse', 'HEAD'], {
  cwd: checkoutRoot,
  encoding: 'utf8',
}).trim();
if (actualCommit !== REACT_18_BASELINE.commit) {
  throw new Error(
    `React 18 commit mismatch: expected ${REACT_18_BASELINE.commit}, received ${actualCommit}`
  );
}
copySelectedReact18Sources({
  reactRootDir: checkoutRoot,
  stagingRoot,
});

const audit = auditReact18Alignment({
  groups: REACT_18_SOURCE_GROUPS.map((group) => ({
    ...group,
    upstreamDirectory: resolve(stagingRoot, group.stagingDirectory),
    localDirectory: resolve(root, group.localDirectory),
  })),
  fileExclusions: REACT_18_FILE_EXCLUSIONS,
  caseOverrides: REACT_18_CASE_OVERRIDES,
});
writeFileSync(auditPath, `${JSON.stringify(audit, null, 2)}\n`);

const result = spawnSync(
  'pnpm',
  [
    'exec',
    'vitest',
    '--run',
    '--project=react18',
    '--includeTaskLocation',
    '--reporter=json',
    `--outputFile=${resultsPath}`,
  ],
  {
    cwd: root,
    env: { ...process.env, NODE_ENV: 'production' },
    stdio: 'inherit',
  }
);

if (!Number.isInteger(result.status)) {
  throw (
    result.error ?? new Error('React 18 test process did not exit normally')
  );
}

const vitestResult = JSON.parse(readFileSync(resultsPath, 'utf8'));
const report = renderReact18Report(
  audit,
  vitestResult,
  {
    baseline: REACT_18_BASELINE,
    preAuditResults: REACT_18_PRE_AUDIT_RESULTS,
  },
  { cwd: root }
);
writeFileSync(reportPath, report);
console.log(`React 18 compatibility report written to ${reportPath}`);
process.exitCode = resolveReact18ReportExitCode(audit.complete, result.status);
