import { resolve } from 'node:path';

export const UPSTREAM_URL =
  'https://github.com/krausest/js-framework-benchmark.git';
export const UPSTREAM_COMMIT = 'afe7c118dd217ccae4c10813613ac0d7566b1ef1';
export const VUACT_FRAMEWORK = 'keyed/vuact-hooks-use-transition';
export const REACT_FRAMEWORK = 'keyed/react-hooks-use-transition';
export const VUE_VERSION = '3.5.28';
export const VUACT_RUNTIME_DOM = 'npm:@vuact/runtime-dom@3.5.28-vuact.2';

export const CACHE_ROOT = resolve('scripts/temp/js-framework-benchmark');
export const OUTPUT_ROOT = resolve(
  'docs/benchmark-results/js-framework-benchmark'
);
