import { describe, expect, it } from 'vitest';
import { renderReact19Report } from '../react-19-tests/report.js';

describe('React 19 compatibility report', () => {
  it('renders pass, fail, architecture-divergence, harness-blocked, and excluded rows', () => {
    const report = renderReact19Report(
      {
        numTotalTests: 4,
        numPassedTests: 2,
        numFailedTests: 1,
        numPendingTests: 1,
        testResults: [
          {
            name: '/workspace/packages/vuact/src/__tests__/react-reconciler-19/ReactUse-test.tsx',
            assertionResults: [
              {
                title: 'basic use(promise)',
                status: 'passed',
                failureMessages: [],
              },
              {
                title: 'basic use(context)',
                status: 'passed',
                failureMessages: [],
              },
              {
                title: 'isPending remains true until async action finishes',
                status: 'failed',
                failureMessages: [
                  'AssertionError: expected left | right\n    at /workspace/private/file.ts:10:2',
                ],
              },
              {
                title: 'waits for unsupported scheduler work',
                status: 'pending',
                failureMessages: [],
              },
            ],
          },
        ],
      },
      {
        baseline: {
          repository: 'https://github.com/facebook/react.git',
          tag: 'v19.2.8',
          commit: '1dd4ecbdabf826f527fc9a58c05ea70375b7d170',
        },
        cases: [
          {
            upstream: 'packages/react-reconciler/src/__tests__/ReactUse-test.js',
            local:
              'packages/vuact/src/__tests__/react-reconciler-19/ReactUse-test.tsx',
            capability: 'use',
          },
        ],
        harnessBlocked: [
          {
            local:
              'packages/vuact/src/__tests__/react-reconciler-19/ReactUse-test.tsx',
            caseNames: ['waits for unsupported scheduler work'],
            reason: 'The local scheduler cannot yield part-way through work.',
          },
        ],
        architectureDivergences: [
          {
            local:
              'packages/vuact/src/__tests__/react-reconciler-19/ReactUse-test.tsx',
            caseNames: ['basic use(promise)'],
            reason: 'Vuact does not emulate Fiber retry timing.',
          },
        ],
        exclusions: [
          {
            capability: 'captureOwnerStack',
            upstream:
              'packages/react-reconciler/src/__tests__/ReactOwnerStacks-test.js',
            reason: 'Vuact currently always returns null.',
          },
        ],
      },
      { cwd: '/workspace', runDate: '2026-08-22' }
    );

    expect(report).toContain(
      '| architecture-divergence | `packages/react-reconciler/src/__tests__/ReactUse-test.js` | `basic use(promise)` | `use` |'
    );
    expect(report).toContain(
      '| fail | `packages/react-reconciler/src/__tests__/ReactUse-test.js` | `isPending remains true until async action finishes` | `use` |'
    );
    expect(report).toContain(
      '| harness-blocked | `packages/react-reconciler/src/__tests__/ReactUse-test.js` | `waits for unsupported scheduler work` | `use` |'
    );
    expect(report).toContain(
      '| excluded | `packages/react-reconciler/src/__tests__/ReactOwnerStacks-test.js` | `all cases` | `captureOwnerStack` |'
    );
    expect(report).toContain('pass: 1');
    expect(report).toContain('fail: 1');
    expect(report).toContain('architecture-divergence: 1');
    expect(report).toContain('harness-blocked: 1');
    expect(report).toContain('excluded: 1');
    expect(report).toContain(
      'Vitest 执行结果：passed: 2；failed: 1；skipped: 1'
    );
    expect(report).toContain('AssertionError: expected left \\| right');
    expect(report).toContain('Create a focused runtime follow-up.');
    expect(report).toContain(
      'Documented difference; do not emulate Fiber internals.'
    );
    expect(report).toContain('Improve the harness before judging runtime compatibility.');
    expect(report).toContain('Implement the API before importing its tests.');
    expect(report).toContain('后续建议');
    expect(report).not.toContain('/workspace/private/file.ts');
  });
});
