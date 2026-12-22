export const REACT_19_BASELINE = Object.freeze({
  repository: 'https://github.com/facebook/react.git',
  tag: 'v19.3.1',
  commit: '61aa00df822d0eb76d0362eb8b6fdd3527693efe',
});

export const REACT_19_SUITES = Object.freeze([
  {
    packageName: 'react-reconciler',
    sourceFile: 'ReactUse-test.js',
    destination:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactUse-test.tsx',
    capabilities: ['use'],
  },
  {
    packageName: 'react-reconciler',
    sourceFile: 'ReactAsyncActions-test.js',
    destination:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactAsyncActions-test.tsx',
    capabilities: ['useTransition', 'startTransition', 'useOptimistic'],
  },
  {
    packageName: 'react-reconciler',
    sourceFile: 'ReactDeferredValue-test.js',
    destination:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactDeferredValue-test.tsx',
    capabilities: ['useDeferredValue initialValue'],
  },
  {
    packageName: 'react-reconciler',
    sourceFile: 'useEffectEvent-test.js',
    destination:
      'packages/vuact/src/__tests__/react-reconciler-19/useEffectEvent-test.tsx',
    capabilities: ['useEffectEvent'],
  },
  {
    packageName: 'react-reconciler',
    sourceFile: 'useMemoCache-test.js',
    destination:
      'packages/vuact/src/__tests__/react-reconciler-19/useMemoCache-test.tsx',
    capabilities: ['useMemoCache', 'react/compiler-runtime'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMForm-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMForm-test.tsx',
    capabilities: [
      'form action',
      'formAction',
      'useFormStatus',
      'useActionState',
    ],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'refs-test.js',
    destination: 'packages/vuact-dom/src/__tests__/react-dom-19/refs-test.tsx',
    capabilities: ['callback ref cleanup'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMBrowser-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMBrowser-test.tsx',
    capabilities: ['browser()'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMActivity-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMActivity-test.tsx',
    capabilities: ['Activity', 'unstable_LegacyHidden'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMFragmentRefs-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMFragmentRefs-test.tsx',
    capabilities: ['Fragment refs', 'FragmentInstance'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMViewTransition-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMViewTransition-test.tsx',
    capabilities: ['ViewTransition'],
  },
]);

export const REACT_19_CASES = Object.freeze([
  {
    upstream: 'packages/react-reconciler/src/__tests__/ReactUse-test.js',
    local: 'packages/vuact/src/__tests__/react-reconciler-19/ReactUse-test.tsx',
    capability: 'use',
  },
  {
    upstream:
      'packages/react-reconciler/src/__tests__/ReactAsyncActions-test.js',
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactAsyncActions-test.tsx',
    capability: 'useTransition, startTransition, useOptimistic',
  },
  {
    upstream:
      'packages/react-reconciler/src/__tests__/ReactDeferredValue-test.js',
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactDeferredValue-test.tsx',
    capability: 'useDeferredValue initialValue',
  },
  {
    upstream: 'packages/react-reconciler/src/__tests__/useEffectEvent-test.js',
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/useEffectEvent-test.tsx',
    capability: 'useEffectEvent',
  },
  {
    upstream: 'packages/react-reconciler/src/__tests__/useMemoCache-test.js',
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/useMemoCache-test.tsx',
    capability: 'useMemoCache, react/compiler-runtime',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactDOMForm-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMForm-test.tsx',
    capability: 'form action, formAction, useFormStatus, useActionState',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/refs-test.js',
    local: 'packages/vuact-dom/src/__tests__/react-dom-19/refs-test.tsx',
    capability: 'callback ref cleanup',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactDOMBrowser-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMBrowser-test.tsx',
    capability: 'browser()',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactDOMActivity-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMActivity-test.tsx',
    capability: 'Activity, unstable_LegacyHidden',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactDOMFragmentRefs-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMFragmentRefs-test.tsx',
    capability: 'Fragment refs, FragmentInstance',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactDOMViewTransition-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMViewTransition-test.tsx',
    capability: 'ViewTransition',
  },
]);

export const REACT_19_HARNESS_BLOCKED = Object.freeze([
  {
    local: 'packages/vuact/src/__tests__/react-reconciler-19/ReactUse-test.tsx',
    caseNames: [
      'if suspended fiber is pinged in a microtask, it does not block a transition from completing',
      "using a promise that's not cached between attempts",
      'erroring in the same component as an uncached promise does not result in an infinite loop',
      'interrupting while yielded should reset contexts',
      'during a transition, can unwrap async operations even if nothing is cached',
      "does not prevent a Suspense fallback from showing if it's a new boundary, even during a transition",
      'when waiting for data to resolve, an update on a different root does not cause work to be dropped',
      'load multiple nested Suspense boundaries (uncached requests)',
      'use() combined with render phase updates',
      'basic async component',
      'async child of a non-function component (e.g. a class)',
      'async children are transparently unwrapped before being reconciled (top level)',
      'unwrap uncached promises inside forwardRef',
      'unwrap uncached promises inside memo',
      'unwrap uncached promises in component that accesses legacy context',
      'an async component outside of a Suspense boundary crashes with an error (resolves in microtask)',
      'an async component outside of a Suspense boundary crashes with an error (resolves in macrotask)',
      'warn if async client component calls a hook (e.g. useState) during a non-sync update',
      'warn if async client component calls a hook (e.g. use)',
      'async generator component',
      'async iterable children',
    ],
    reason:
      'The imported case requires React internal concurrent scheduling semantics that the local harness cannot drive reliably.',
  },
  {
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactAsyncActions-test.tsx',
    caseNames: ['reconciles against new items when optimisticKey is used'],
    reason:
      'Upstream test is gated behind enableOptimisticKey, which remains experimental and is disabled in stable React 19.3.1.',
  },
  {
    local: 'packages/vuact/src/__tests__/react-reconciler-19/ReactUse-test.tsx',
    caseNames: [
      'throws a descriptive error when a rejected promise without a reason property is passed to use()',
      'throws a descriptive error when a rejected promise without a reason property is used as a child',
    ],
    reason:
      'These cases assert root onUncaughtError, componentStack, and captureOwnerStack output; the local noop harness does not implement those diagnostics yet. The runtime error message itself is covered by the local unit tests.',
  },
  {
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/useEffectEvent-test.tsx',
    caseNames: ['throws when called in render'],
    reason:
      'Vue handles render errors internally; the local noop harness cannot observe the thrown render error with waitForThrow. The runtime error message itself is covered by the local unit tests.',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMViewTransition-test.tsx',
    caseNames: ['handles ViewTransition wrapping Suspense inside SuspenseList'],
    reason:
      'Upstream case is gated behind enableSuspenseList, which is disabled in stable React 19.3.1.',
  },
]);

export const REACT_19_ARCHITECTURE_DIVERGENCES = Object.freeze([
  {
    local: 'packages/vuact/src/__tests__/react-reconciler-19/ReactUse-test.tsx',
    caseNames: [
      'if suspended fiber is pinged in a microtask, retry immediately without unwinding the stack',
      'basic use(promise)',
      'using a rejected promise will throw',
      'use(promise) in multiple components',
      'use(promise) in multiple sibling components',
      'when waiting for data to resolve, a fresh update will trigger a restart',
      'while suspended, hooks cannot be called (i.e. current dispatcher is unset correctly)',
      'does not suspend indefinitely if an interleaved update was skipped',
      'when replaying a suspended component, reuses the hooks computed during the previous attempt (Memo)',
      'when replaying a suspended component, reuses the hooks computed during the previous attempt (State)',
      'when replaying a suspended component, reuses the hooks computed during the previous attempt (DebugValue+State)',
      'wrap an async function with useMemo to skip running the function twice when loading new data',
      'load multiple nested Suspense boundaries',
      'async children are transparently unwrapped before being reconciled (siblings)',
      'async children are transparently unwrapped before being reconciled (siblings, reordered)',
      'basic Context as node',
      'regression test: updates while component is suspended should not be mistaken for render phase updates',
      'regression: does not get stuck in pending state after `use` suspends (when `use` comes before all hooks)',
      'regression: does not get stuck in pending state after `use` suspends (when `use` in in the middle of hook list)',
    ],
    reason:
      '这些断言依赖 Fiber 特有的 Suspense 重试时机、hook replay、交错更新或 sibling 遍历；Vuact 基于 Vue 递归渲染，不复刻这些内部调度行为。',
  },
  {
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactAsyncActions-test.tsx',
    caseNames: [
      'multiple async action updates in the same scope are entangled together',
      "if a sync action throws, it's rethrown from the `useTransition`",
      "if an async action throws, it's rethrown from the `useTransition`",
      'if there are multiple entangled actions, and one of them errors, it only affects that action',
      'useOptimistic can update repeatedly in the same async action',
      'useOptimistic warns if outside of a transition',
    ],
    reason:
      '最终 state 和错误行为继续由执行用例验证；render 顺序、sibling prerender 和错误边界 replay 次数遵循 Vue，不与 Fiber 对齐。',
  },
  {
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/useEffectEvent-test.tsx',
    caseNames: [
      'fires all (interleaved) effects with useEffectEvent in correct order',
      'correctly mutates effect event with Activity',
      'effect events are fresh inside Activity',
    ],
    reason:
      'useInsertionEffect 复用 layout 队列，且 Vue 没有 Fiber 的 insertion/layout 交错执行与 Activity hidden subtree 语义。',
  },
  {
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/useMemoCache-test.tsx',
    caseNames: [
      'update component using cache with throw during render',
      'reuses computations from suspended/interrupted render attempts during an update',
    ],
    reason:
      'Vue 错误边界只渲染一次、不会重放，且没有 Fiber 的 Suspense interrupted render retry 机制。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMActivity-test.tsx',
    caseNames: [
      'reveal an inner Suspense boundary without revealing an outer Activity on the same host child',
    ],
    reason:
      'Vue KeepAlive 在 Suspense 挂起时移除旧内容 DOM，而不是像 Fiber 一样保留旧 DOM 并以 display:none 与 fallback 并存。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMFragmentRefs-test.tsx',
    caseNames: [
      'handles multiple portals to the same element',
      'handles empty fragments',
    ],
    reason:
      'Vue Teleport 与 Fiber portal 的挂载/更新顺序不同，且 Vue 没有 Fiber sibling 树；空 Fragment 的 compareDocumentPosition 以真实 DOM 锚点为准，不复刻 React portal sibling 的 fiber 顺序。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMForm-test.tsx',
    caseNames: [
      'sync errors in form actions can be captured by an error boundary',
      'async errors in form actions can be captured by an error boundary',
      'useActionState: error handling (sync action)',
      'useActionState: error handling (async action)',
      'useActionState: when an action errors, subsequent actions are canceled',
    ],
    reason:
      '最终错误边界和 action 队列行为继续由执行用例验证；Vue 错误边界只渲染一次，不复刻 Fiber 的错误 replay 次数。',
  },
]);

export const REACT_19_EXCLUSIONS = Object.freeze([
  {
    capability: 'document metadata/resources SSR/Float semantics',
    upstream: 'packages/react-dom/src/__tests__/ReactDOMFloat-test.js',
    reason:
      'Client-side resource hints (including imageSrcSet/dedupe parity and stylesheet/script/modulepreload short-circuiting) and document metadata hoisting (title, meta, link, style resources, stylesheet precedence/retention) are implemented for common client paths. Fizz/SSR hoisting, hydration preload/mismatch matching, stylesheet load-blocking Suspense integration, shadowRoot/svg/noscript hoist exceptions, and full upstream warning parity remain out of scope.',
  },
  {
    capability: 'captureOwnerStack Fizz server stacks and cross-task reset',
    upstream:
      'packages/react-reconciler/src/__tests__/ReactOwnerStacks-test.js',
    reason:
      'Client development owner chains via element._owner are implemented. Fizz server task stacks, cross-task owner-stack limit reset, and upstream production bundle shape remain out of scope.',
  },
  {
    capability:
      'RSC, ViewTransition server/Fizz semantics, and static Fizz streaming',
    upstream: 'multiple React 19.3.1 suites',
    reason:
      'React 19 public export symbols are aligned; client root error callbacks/useId format, Activity DOM visibility/hidden effects, Fragment refs/FragmentInstance client DOM semantics, and ViewTransition client callbacks/classes/startViewTransition integration are implemented with documented exceptions. ViewTransition SSR/Fizz/gesture semantics, RSC/Flight, and static Fizz streaming runtime semantics remain out of scope.',
  },
]);
