import { spawnSync } from 'child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'fs';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';
import {
  REACT_19_BASELINE,
  REACT_19_CASES,
  REACT_19_ARCHITECTURE_DIVERGENCES,
  REACT_19_EXCLUSIONS,
  REACT_19_HARNESS_BLOCKED,
} from './manifest.js';
import { renderReact19Report } from './report.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const resultsPath = resolve(root, 'scripts/temp/react-19-results.json');
const reportPath = resolve(root, 'docs/react-19-upstream-test-report.md');
mkdirSync(dirname(resultsPath), { recursive: true });

const result = spawnSync(
  'pnpm',
  [
    'exec',
    'vitest',
    '--run',
    '--project=react19',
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
    result.error ?? new Error('React 19 test process did not exit normally')
  );
}

const vitestResult = JSON.parse(readFileSync(resultsPath, 'utf8'));
const report = renderReact19Report(
  vitestResult,
  {
    baseline: REACT_19_BASELINE,
    cases: REACT_19_CASES,
    exclusions: REACT_19_EXCLUSIONS,
    harnessBlocked: REACT_19_HARNESS_BLOCKED,
    architectureDivergences: REACT_19_ARCHITECTURE_DIVERGENCES,
  },
  { cwd: root }
);
writeFileSync(reportPath, report);
console.log(`React 19 compatibility report written to ${reportPath}`);
process.exitCode = result.status;
