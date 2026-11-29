export const REACT_18_BASELINE = Object.freeze({
  repository: 'https://github.com/facebook/react.git',
  tag: 'v18.3.1',
  commit: 'f1338f8080abd1386454a10bbf93d67bfe37ce85',
});

export const REACT_18_PRE_AUDIT_RESULTS = Object.freeze({
  passed: 1314,
  failed: 0,
  skipped: 999,
  total: 2313,
});

export const REACT_18_SOURCE_GROUPS = Object.freeze([
  {
    upstreamPackage: 'react',
    stagingDirectory: 'react',
    localDirectory: 'packages/vuact/src/__tests__/react-18',
  },
  {
    upstreamPackage: 'react-reconciler',
    stagingDirectory: 'react-reconciler',
    localDirectory: 'packages/vuact/src/__tests__/react-reconciler-18',
  },
  {
    upstreamPackage: 'react-dom',
    stagingDirectory: 'react-dom',
    localDirectory: 'packages/vuact-dom/src/__tests__/react-dom-18',
  },
]);

export const REACT_18_FILE_EXCLUSIONS = Object.freeze([
  {
    upstream: 'react/createReactClassIntegration-test.js',
    status: 'deprecated-or-internal',
    reason:
      'The suite targets the separate legacy create-react-class package, which is not part of the Vuact runtime contract.',
  },
  {
    upstream: 'react/ReactClassEquivalence-test.js',
    status: 'deprecated-or-internal',
    reason:
      'The suite compares React upstream source fixtures written in different languages and does not exercise runtime behavior.',
  },
  {
    upstream: 'react/ReactProfiler-test.internal.js',
    status: 'architecture-divergence',
    reason:
      'Profiler timing and commit accounting depend on the Fiber render and commit model that Vuact does not emulate.',
  },
  {
    upstream: 'react/ReactProfilerDevToolsIntegration-test.internal.js',
    status: 'architecture-divergence',
    reason:
      'The suite validates Fiber profiler and React DevTools internals rather than portable public rendering behavior.',
  },
  {
    upstream: 'react/ReactVersion-test.js',
    status: 'excluded',
    reason:
      'The suite validates that the React package export matches React package.json; Vuact has its own package version contract.',
  },
  {
    upstream: 'react-reconciler/ReactFiberHostContext-test.internal.js',
    status: 'deprecated-or-internal',
    reason:
      'The suite directly constructs react-reconciler and validates its host context interface, which Vuact does not expose.',
  },
  {
    upstream: 'react-reconciler/ReactIncrementalErrorReplay-test.internal.js',
    status: 'architecture-divergence',
    reason:
      'The upstream case validates copying private Fiber fields during error replay; the similarly named Vuact file covers public error recovery instead.',
  },
  {
    upstream: 'react-reconciler/ReactPersistent-test.js',
    status: 'deprecated-or-internal',
    reason:
      'The suite targets the internal persistent reconciler renderer, while Vuact renders through the Vue mutation renderer.',
  },
  {
    upstream: 'react-reconciler/ReactPersistentUpdatesMinimalism-test.js',
    status: 'architecture-divergence',
    reason:
      'The suite asserts persistent Fiber tree reuse and cloning details that do not exist in the Vue mutation renderer.',
  },
  {
    upstream: 'react-dom/ReactErrorLoggingRecovery-test.js',
    status: 'harness-blocked',
    reason:
      'The suite requires loading the runtime before creating an isolated JSDOM global and driving fake timers in a Node-only environment.',
  },
  {
    upstream: 'react/ReactElement-test.js',
    caseNames: [
      'uses the fallback value when in an environment without Symbol',
    ],
    status: 'excluded',
    reason: 'Vuact does not enable React WWW Symbol fallback semantics.',
  },
]);

export const REACT_18_CASE_OVERRIDES = Object.freeze([
  {
    upstream: 'react/ReactContextValidator-test.js',
    upstreamLine: 366,
    caseNames: [
      'ReactContextValidator > should pass next context to lifecycles',
    ],
    localCaseName:
      'ReactContextValidator > should pass next context to lifecycles1',
    reason: 'The adapted test has a local-only title suffix.',
  },
]);
