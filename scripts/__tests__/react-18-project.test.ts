import { describe, expect, it } from 'vitest';
import {
  REACT_18_TEST_INCLUDE,
  VUACT_TEST_EXCLUDE,
} from '../../vitest.config';
import packageJson from '../../package.json';

describe('React 18 Vitest project', () => {
  it('isolates upstream React 18 tests from local Vuact tests', () => {
    expect(REACT_18_TEST_INCLUDE).toEqual([
      'packages/vuact/src/__tests__/react-18/**/*test?(.internal).?(c|m)[jt]s?(x)',
      'packages/vuact/src/__tests__/react-reconciler-18/**/*test?(.internal).?(c|m)[jt]s?(x)',
      'packages/vuact-dom/src/__tests__/react-dom-18/**/*test?(.internal).?(c|m)[jt]s?(x)',
    ]);
    expect(VUACT_TEST_EXCLUDE).toEqual(
      expect.arrayContaining([
        'packages/vuact/src/__tests__/react-18/**',
        'packages/vuact/src/__tests__/react-reconciler-18/**',
        'packages/vuact-dom/src/__tests__/react-dom-18/**',
      ])
    );
  });

  it('runs React 18 and React 19 compatibility suites from the root test command', () => {
    expect(packageJson.scripts.test).toContain('pnpm test:react18');
    expect(packageJson.scripts.test).toContain('pnpm test:react19');
  });
});
