import { describe, expect, it } from 'vitest';
import {
  renderReact18Report,
  resolveReact18ReportExitCode,
} from '../react-18-tests/report.js';

describe('React 18 compatibility report', () => {
  it('separates source completeness from runtime compatibility', () => {
    const report = renderReact18Report(
      {
        complete: true,
        summary: {
          upstreamFiles: 2,
          localFiles: 2,
          upstreamCases: 4,
          mappedCases: 3,
          excludedCases: 1,
          unclassifiedCases: 0,
          localExtraCases: 0,
          unclassifiedFiles: 0,
          invalidRegistrations: 0,
          dynamicCases: 0,
        },
        files: [],
        invalidRegistrations: [],
        dynamicCases: [],
        cases: [
          {
            upstream: 'react/One-test.js',
            upstreamCase: 'One > passes',
            upstreamLine: 10,
            local: '/workspace/packages/vuact/src/__tests__/react-18/One-test.ts',
            localCase: 'One > passes',
            localLine: 12,
            registration: 'run',
            status: 'mapped',
            reason: '',
          },
          {
            upstream: 'react/One-test.js',
            upstreamCase: 'One > fails',
            upstreamLine: 20,
            local: '/workspace/packages/vuact/src/__tests__/react-18/One-test.ts',
            localCase: 'One > fails',
            localLine: 22,
            registration: 'run',
            status: 'mapped',
            reason: '',
          },
          {
            upstream: 'react/One-test.js',
            upstreamCase: 'One > skipped',
            upstreamLine: 30,
            local: '/workspace/packages/vuact/src/__tests__/react-18/One-test.ts',
            localCase: 'One > skipped',
            localLine: 32,
            registration: 'skip-if',
            status: 'mapped',
            reason: '',
          },
          {
            upstream: 'react/Internal-test.js',
            upstreamCase: 'Internal > fiber timing',
            upstreamLine: 5,
            local: null,
            localCase: null,
            localLine: null,
            registration: null,
            status: 'architecture-divergence',
            reason: 'Fiber-only timing.',
          },
          {
            upstream: 'react/Missing-test.js',
            upstreamCase: 'Missing > public behavior',
            upstreamLine: 7,
            local: null,
            localCase: null,
            localLine: null,
            registration: null,
            status: 'public-behavior-fail',
            structuralStatus: 'public-behavior-fail',
            reason: 'The adapted suite omits this public behavior.',
          },
        ],
      },
      {
        numTotalTests: 3,
        numPassedTests: 1,
        numFailedTests: 1,
        numPendingTests: 1,
        numTodoTests: 2,
        testResults: [
          {
            name: '/workspace/packages/vuact/src/__tests__/react-18/One-test.ts',
            assertionResults: [
              { title: 'passes', status: 'passed', failureMessages: [] },
              {
                title: 'fails',
                status: 'failed',
                failureMessages: [
                  'AssertionError: expected left | right\n    at /workspace/private/file.ts:10:2',
                ],
              },
              { title: 'skipped', status: 'pending', failureMessages: [] },
              { title: 'explicit skip', status: 'skipped', failureMessages: [] },
            ],
          },
        ],
      },
      {
        baseline: {
          repository: 'https://github.com/facebook/react.git',
          tag: 'v18.3.1',
          commit: 'f1338f8080abd1386454a10bbf93d67bfe37ce85',
        },
      },
      { cwd: '/workspace', runDate: '2026-08-22' }
    );

    expect(report).toContain('来源完整性：通过');
    expect(report).toContain('行为兼容性：存在 2 个公开行为差异');
    expect(report).toContain('pass: 1');
    expect(report).toContain('public-behavior-fail: 2');
    expect(report).toContain('not-executed: 1');
    expect(report).toContain('architecture-divergence: 1');
    expect(report).toContain(
      'Vitest 执行结果：passed: 1；failed: 1；skipped: 1；pending/todo: 1；total: 4'
    );
    expect(report).toContain('AssertionError: expected left \\| right');
    expect(report).not.toContain('/workspace/private/file.ts');
  });

  it('reports incomplete source coverage and propagates audit failure', () => {
    const report = renderReact18Report(
      {
        complete: false,
        summary: {
          upstreamFiles: 1,
          localFiles: 0,
          upstreamCases: 1,
          mappedCases: 0,
          excludedCases: 0,
          unclassifiedCases: 1,
          localExtraCases: 0,
          unclassifiedFiles: 1,
          invalidRegistrations: 0,
          dynamicCases: 0,
        },
        files: [],
        invalidRegistrations: [],
        dynamicCases: [],
        cases: [],
      },
      {
        numTotalTests: 0,
        numPassedTests: 0,
        numFailedTests: 0,
        numPendingTests: 0,
        testResults: [],
      },
      {
        baseline: {
          repository: 'https://github.com/facebook/react.git',
          tag: 'v18.3.1',
          commit: 'f1338f8080abd1386454a10bbf93d67bfe37ce85',
        },
      },
      { cwd: '/workspace', runDate: '2026-08-22' }
    );

    expect(report).toContain('来源完整性：未通过');
    expect(resolveReact18ReportExitCode(false, 0)).toBe(1);
    expect(resolveReact18ReportExitCode(true, 0)).toBe(0);
    expect(resolveReact18ReportExitCode(true, 2)).toBe(2);
  });

  it('reports Vitest todo cases as not executed', () => {
    const report = renderReact18Report(
      {
        complete: true,
        summary: {
          upstreamFiles: 1,
          localFiles: 1,
          upstreamCases: 1,
          mappedCases: 1,
          excludedCases: 0,
          unclassifiedCases: 0,
          localExtraCases: 0,
          unclassifiedFiles: 0,
          invalidRegistrations: 0,
          dynamicCases: 0,
        },
        files: [],
        invalidRegistrations: [],
        dynamicCases: [],
        cases: [
          {
            upstream: 'react/One-test.js',
            upstreamCase: 'One > todo',
            upstreamLine: 10,
            local: '/workspace/packages/vuact/src/__tests__/react-18/One-test.ts',
            localCase: 'One > todo',
            localLine: 12,
            registration: 'todo',
            status: 'mapped',
            reason: '',
          },
        ],
      },
      {
        numTotalTests: 1,
        numPassedTests: 0,
        numFailedTests: 0,
        numPendingTests: 0,
        numTodoTests: 1,
        testResults: [
          {
            name: '/workspace/packages/vuact/src/__tests__/react-18/One-test.ts',
            assertionResults: [
              {
                title: 'todo',
                fullName: 'One todo',
                status: 'todo',
                location: { line: 12 },
                failureMessages: [],
              },
            ],
          },
        ],
      },
      {
        baseline: {
          repository: 'https://github.com/facebook/react.git',
          tag: 'v18.3.1',
          commit: 'f1338f8080abd1386454a10bbf93d67bfe37ce85',
        },
      },
      { cwd: '/workspace', runDate: '2026-08-22' }
    );

    expect(report).toContain('public-behavior-fail: 0');
    expect(report).toContain('not-executed: 1');
    expect(report).toContain('pending/todo: 1');
  });
});
