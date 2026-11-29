import { describe, expect, it } from 'vitest';
import {
  REACT_18_BASELINE,
  REACT_18_FILE_EXCLUSIONS,
  REACT_18_PRE_AUDIT_RESULTS,
  REACT_18_SOURCE_GROUPS,
} from '../react-18-tests/manifest.js';

describe('React 18 upstream manifest', () => {
  it('pins the final stable React 18 release', () => {
    expect(REACT_18_BASELINE).toEqual({
      repository: 'https://github.com/facebook/react.git',
      tag: 'v18.3.1',
      commit: 'f1338f8080abd1386454a10bbf93d67bfe37ce85',
    });
  });

  it('maps each upstream package to the adapted local directory', () => {
    expect(
      REACT_18_SOURCE_GROUPS.map(({ upstreamPackage, localDirectory }) => ({
        upstreamPackage,
        localDirectory,
      }))
    ).toEqual([
      {
        upstreamPackage: 'react',
        localDirectory: 'packages/vuact/src/__tests__/react-18',
      },
      {
        upstreamPackage: 'react-reconciler',
        localDirectory: 'packages/vuact/src/__tests__/react-reconciler-18',
      },
      {
        upstreamPackage: 'react-dom',
        localDirectory: 'packages/vuact-dom/src/__tests__/react-dom-18',
      },
    ]);
  });

  it('records the pre-audit execution baseline', () => {
    expect(REACT_18_PRE_AUDIT_RESULTS).toEqual({
      passed: 1314,
      failed: 0,
      skipped: 999,
      total: 2313,
    });
  });

  it('classifies every upstream file that is not adapted locally', () => {
    expect(
      REACT_18_FILE_EXCLUSIONS.filter((item) => !item.caseNames)
        .map((item) => item.upstream)
        .sort()
    ).toEqual(
      [
        'react-dom/ReactErrorLoggingRecovery-test.js',
        'react-reconciler/ReactFiberHostContext-test.internal.js',
        'react-reconciler/ReactIncrementalErrorReplay-test.internal.js',
        'react-reconciler/ReactPersistent-test.js',
        'react-reconciler/ReactPersistentUpdatesMinimalism-test.js',
        'react/ReactClassEquivalence-test.js',
        'react/ReactProfiler-test.internal.js',
        'react/ReactProfilerDevToolsIntegration-test.internal.js',
        'react/ReactVersion-test.js',
        'react/createReactClassIntegration-test.js',
      ]
    );
    expect(
      REACT_18_FILE_EXCLUSIONS.every(
        (item) => item.status && item.reason.trim().length > 0
      )
    ).toBe(true);
  });
});
