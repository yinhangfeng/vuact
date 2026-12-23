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
    packageName: 'react-reconciler',
    sourceFile: 'ReactOwnerStacks-test.js',
    destination:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactOwnerStacks-test.tsx',
    capabilities: ['captureOwnerStack', 'owner stacks (dev client)'],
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
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMSingletonComponents-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMSingletonComponents-test.tsx',
    capabilities: ['HostSingleton', 'Document root', 'html/head/body'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMFragmentRefsDocument-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMFragmentRefsDocument-test.tsx',
    capabilities: ['Fragment refs', 'Document host singletons'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMHostComponentTransitions-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMHostComponentTransitions-test.tsx',
    capabilities: ['HostSingleton', 'resource transitions'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactClassComponentPropResolutionFizz-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactClassComponentPropResolutionFizz-test.tsx',
    capabilities: ['class component prop resolution during Fizz hydration'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMUseId-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMUseId-test.tsx',
    capabilities: [
      'useId tree ids',
      'useId hydration',
      'SuspenseList hydration',
    ],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactServerRendering-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactServerRendering-test.tsx',
    capabilities: [
      'renderToString',
      'renderToStaticMarkup',
      'Suspense fallback',
      'React.lazy',
      'ReactSharedInternals.H.readContext',
      'contextType',
    ],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMFizzStaticNode-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMFizzStaticNode-test.tsx',
    capabilities: [
      'prerender',
      'prerenderToNodeStream',
      'static Suspense',
      'prerender abort',
    ],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMFizzStatic-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMFizzStatic-test.tsx',
    capabilities: [
      'prerenderToNodeStream',
      'static hydration',
      'importMap',
      'onHeaders Link',
      'fallback prewarming',
    ],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMFizzStaticBrowser-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMFizzStaticBrowser-test.tsx',
    capabilities: [
      'browser static prerender',
      'abort signal lifetime',
      'onHeaders',
    ],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMFizzServerBrowser-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMFizzServerBrowser-test.tsx',
    capabilities: [
      'renderToReadableStream',
      'streaming Suspense',
      'stream abort',
      'reader cancellation',
    ],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMFizzForm-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMFizzForm-test.tsx',
    capabilities: [
      'form action SSR',
      'formAction SSR',
      'server action hidden fields',
      'useFormStatus SSR',
    ],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMFizzDeferredValue-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMFizzDeferredValue-test.tsx',
    capabilities: [
      'renderToReadableStream',
      'useDeferredValue initialValue',
      'streaming hydration priority',
    ],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMFizzSuppressHydrationWarning-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMFizzSuppressHydrationWarning-test.tsx',
    capabilities: [
      'renderToPipeableStream',
      'suppressHydrationWarning',
      'selective hydration recovery',
    ],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMFizzViewTransition-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMFizzViewTransition-test.tsx',
    capabilities: [
      'renderToPipeableStream',
      'ViewTransition SSR annotations',
      'Suspense enter/exit view transitions',
      'parent enter/exit relay',
      'streaming reveal view transition styles',
    ],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMFizzSuspenseList-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMFizzSuspenseList-test.tsx',
    capabilities: [
      'unstable_SuspenseList',
      'renderToPipeableStream',
      'forwards/backwards/together/independent reveal order',
      'nested SuspenseList',
      'streaming boundary reveal and abort/error',
    ],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMFizzServerEdge-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMFizzServerEdge-test.tsx',
    capabilities: [
      'renderToReadableStream edge',
      'stream-close resource hints',
      'large shell error recovery',
    ],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMFizzServerNode-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMFizzServerNode-test.tsx',
    capabilities: [
      'renderToPipeableStream',
      'Node renderToReadableStream',
      'streaming Suspense',
      'pipeable abort',
      'destination stream errors',
    ],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMRoot-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMRoot-test.tsx',
    capabilities: [
      'createRoot',
      'hydrateRoot',
      'root container validation',
      'root unmount guards',
    ],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactServerRenderingHydration-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactServerRenderingHydration-test.tsx',
    capabilities: [
      'server rendering hydration',
      'dangerouslySetInnerHTML hydration',
      'SSR portal rejection',
    ],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMComponentTree-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMComponentTree-test.tsx',
    capabilities: ['host component instance tree'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMOption-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMOption-test.tsx',
    capabilities: ['option rendering'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMSVG-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMSVG-test.tsx',
    capabilities: ['SVG namespace', 'foreignObject HTML namespace'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMHooks-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMHooks-test.tsx',
    capabilities: ['DOM hooks', 'event handler updates'],
  },
  {
    packageName: 'react-reconciler',
    sourceFile: 'ReactFragment-test.js',
    destination:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactFragment-test.tsx',
    capabilities: ['Fragment', 'fragment state preservation'],
  },
  {
    packageName: 'react-reconciler',
    sourceFile: 'ReactMemo-test.js',
    destination:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactMemo-test.tsx',
    capabilities: ['memo', 'displayName stack'],
  },
  {
    packageName: 'react-reconciler',
    sourceFile: 'ReactTopLevelText-test.js',
    destination:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactTopLevelText-test.tsx',
    capabilities: ['top-level text'],
  },
  {
    packageName: 'react-reconciler',
    sourceFile: 'ReactTopLevelFragment-test.js',
    destination:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactTopLevelFragment-test.tsx',
    capabilities: ['top-level Fragment'],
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
    upstream:
      'packages/react-reconciler/src/__tests__/ReactOwnerStacks-test.js',
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactOwnerStacks-test.tsx',
    capability: 'captureOwnerStack, owner stacks (dev client)',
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
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactDOMSingletonComponents-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMSingletonComponents-test.tsx',
    capability: 'HostSingleton, Document root, html/head/body',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactDOMFragmentRefsDocument-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMFragmentRefsDocument-test.tsx',
    capability: 'Fragment refs, Document host singletons',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactDOMHostComponentTransitions-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMHostComponentTransitions-test.tsx',
    capability: 'HostSingleton, resource transitions',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactClassComponentPropResolutionFizz-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactClassComponentPropResolutionFizz-test.tsx',
    capability: 'class component prop resolution during Fizz hydration',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactDOMUseId-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMUseId-test.tsx',
    capability: 'useId tree ids, hydration, SuspenseList',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactServerRendering-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactServerRendering-test.tsx',
    capability:
      'renderToString, renderToStaticMarkup, Suspense fallback, React.lazy, contextType',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactDOMFizzStaticNode-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMFizzStaticNode-test.tsx',
    capability:
      'prerender, prerenderToNodeStream, static Suspense, prerender abort',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactDOMFizzStatic-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMFizzStatic-test.tsx',
    capability:
      'prerenderToNodeStream, static hydration, importMap, onHeaders Link, fallback prewarming',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactDOMFizzStaticBrowser-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMFizzStaticBrowser-test.tsx',
    capability: 'browser static prerender, abort signal lifetime, onHeaders',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactDOMFizzServerBrowser-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMFizzServerBrowser-test.tsx',
    capability:
      'renderToReadableStream, streaming Suspense, stream abort, reader cancellation',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactDOMFizzServerNode-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMFizzServerNode-test.tsx',
    capability:
      'renderToPipeableStream, Node renderToReadableStream, streaming Suspense, pipeable abort, destination stream errors',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactDOMFizzForm-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMFizzForm-test.tsx',
    capability:
      'form action SSR, formAction SSR, server action hidden fields, useFormStatus SSR',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactDOMFizzDeferredValue-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMFizzDeferredValue-test.tsx',
    capability:
      'renderToReadableStream, useDeferredValue initialValue, streaming hydration priority',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactDOMFizzSuppressHydrationWarning-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMFizzSuppressHydrationWarning-test.tsx',
    capability:
      'renderToPipeableStream, suppressHydrationWarning, selective hydration recovery',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactDOMFizzSuspenseList-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMFizzSuspenseList-test.tsx',
    capability:
      'unstable_SuspenseList SSR reveal ordering (forwards/backwards/legacy-backwards/together/independent), nested lists, streaming abut/error, fallback logging',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactDOMFizzServerEdge-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMFizzServerEdge-test.tsx',
    capability:
      'renderToReadableStream edge, stream-close resource hints, large shell error recovery',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactDOMFizzViewTransition-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMFizzViewTransition-test.tsx',
    capability:
      'renderToPipeableStream, ViewTransition SSR annotations, Suspense enter/exit view transitions, parent enter/exit relay, streaming reveal view transition styles',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactDOMRoot-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMRoot-test.tsx',
    capability: [
      'createRoot',
      'hydrateRoot',
      'root container validation',
      'root unmount guards',
    ],
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactServerRenderingHydration-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactServerRenderingHydration-test.tsx',
    capability: [
      'server rendering hydration',
      'dangerouslySetInnerHTML hydration',
      'SSR portal rejection',
    ],
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactDOMComponentTree-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMComponentTree-test.tsx',
    capability: 'host component instance tree',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactDOMOption-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMOption-test.tsx',
    capability: 'option rendering',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactDOMSVG-test.js',
    local: 'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMSVG-test.tsx',
    capability: ['SVG namespace', 'foreignObject HTML namespace'],
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactDOMHooks-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMHooks-test.tsx',
    capability: ['DOM hooks', 'event handler updates'],
  },
  {
    upstream: 'packages/react-reconciler/src/__tests__/ReactFragment-test.js',
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactFragment-test.tsx',
    capability: ['Fragment', 'fragment state preservation'],
  },
  {
    upstream: 'packages/react-reconciler/src/__tests__/ReactMemo-test.js',
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactMemo-test.tsx',
    capability: ['memo', 'displayName stack'],
  },
  {
    upstream:
      'packages/react-reconciler/src/__tests__/ReactTopLevelText-test.js',
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactTopLevelText-test.tsx',
    capability: 'top-level text',
  },
  {
    upstream:
      'packages/react-reconciler/src/__tests__/ReactTopLevelFragment-test.js',
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactTopLevelFragment-test.tsx',
    capability: 'top-level Fragment',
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
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMSingletonComponents-test.tsx',
    caseNames: [
      'does not release or reacquire singletons when double invoking effects during hydration',
    ],
    reason:
      'Upstream case is gated behind __DEV__; the production test harness does not double-invoke effects.',
  },
  {
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactOwnerStacks-test.tsx',
    caseNames: ['Fizz: resets the owner stack limit periodically'],
    reason:
      'The local noop renderer does not ship a Fizz server entry, so server task owner stack capture cannot be exercised here.',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMFizzStaticBrowser-test.tsx',
    caseNames: [
      'can resume render of a prerender',
      'can abort while replaying a prerendered tree',
      'can abort and suspend while replaying a prerendered tree',
      'can abort while rendering a resumed segment',
      'can prerender a preamble',
      'will render fallback Document when erroring a boundary above the body',
      'reveals a resumed boundary even when the shell outlined a completed boundary',
      'can omit a preamble with an empty shell if no preamble is ready when prerendering finishes',
      'can resume a partially prerendered SuspenseList',
      'can resume an optimistic keyed slot',
    ],
    reason:
      'Static Fizz resume/postponed state serialization, preamble streaming, resume of a partially prerendered SuspenseList and optimistic key resume semantics are not implemented yet; the prerender, abort, onHeaders, lifetime and error paths plus SuspenseList SSR reveal ordering are covered.',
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
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMSingletonComponents-test.tsx',
    caseNames: [
      'renders into html, head, and body persistently so the node identities never change and extraneous styles are retained',
    ],
    reason:
      'Vuact 的 root 水合采用客户端重渲染回退，不复刻 Fiber 的 DOM 节点保留/复用和 hydration mismatch diff；HostSingleton 客户端挂载、属性/事件/内容清理及 Document FragmentRefs 行为均已覆盖。',
  },
  {
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactOwnerStacks-test.tsx',
    caseNames: ['Fiber: resets the owner stack limit periodically'],
    reason:
      'Vue 在 Suspense ping 后重跑整个子树，会重新渲染已完成的 sibling OwnerStackOne；Fiber 仅继续未完成工作，不复刻其 owner stack limit 时序。',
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
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMUseId-test.tsx',
    caseNames: [
      'Supports SuspenseList (reveal order "backwards") with a single child in a list of many',
      'Supports SuspenseList (reveal order "backwards")',
      'inserting/deleting siblings outside a dehydrated Suspense boundary',
      'inserting/deleting siblings inside a dehydrated Suspense boundary',
    ],
    reason:
      '本地用例保留 Vue 递归水合语义：不输出 upstream Fizz 空 legacy-backwards 行的尾部文本分隔注释，不复制 legacy-backwards 水合顺序 bug，且水合是 eager 的（ref 立即绑定，而非 Fiber selective hydration 延迟绑定）；服务端使用树形 id、DOM 快照和兄弟节点换序复用均按本地行为断言。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactServerRenderingHydration-test.tsx',
    caseNames: [
      'should ignore noscript content on the client and not warn about mismatches',
      'should not re-assign properties on hydration',
      'refers users to apis that support Suspense when something suspends',
      'refers users to apis that support Suspense when something suspends (browser)',
      'allows rendering extra hidden inputs in a form',
      'allows rendering extra hidden inputs immediately before a text instance',
    ],
    reason:
      'Vue 水合按顺序匹配 DOM，不跳过 Fizz 生成的额外隐藏 input；noscript 子树在客户端会重新渲染；自定义元素属性在 Vue 水合时会重新赋值；renderToString 挂起时产生通用的 hydration text mismatch，而不是 React 的 Suspense 专用诊断。',
  },
  {
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactFragment-test.tsx',
    caseNames: [
      'should preserve state of children with 1 level nesting',
      'should not preserve state between array nested in fragment and double nested array',
      'should preserve state between double nested fragment and double nested array',
      'should preserve state of children when adding a fragment wrapped in Lazy',
    ],
    reason:
      'Vue 对嵌套 Fragment/数组的 identity 复用方式与 Fiber fragment 不同，这些嵌套层级下的 state 保留断言不复刻 Fiber 的结构复用细节。',
  },
  {
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactMemo-test.tsx',
    caseNames: [
      'does not drop lower priority state updates when bailing out at higher pri (simple)',
      'does not drop lower priority state updates when bailing out at higher pri (complex)',
    ],
    reason:
      'Vue 没有 Fiber 的 lane 优先级模型，memo bailout 期间低优先级 state update 的保留时序不复刻 Fiber 调度实现。',
  },
  {
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactTopLevelFragment-test.tsx',
    caseNames: ['should preserve state when switching from a single child'],
    reason:
      '单子节点切换到顶层 Fragment 时的子节点 identity 保留规则遵循 Vue Fragment patch 语义，而非 Fiber 顶层 fragment 复用。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMOption-test.tsx',
    caseNames: ['should throw on object children'],
    reason:
      '对象 children 的渲染错误在 Vue 异常处理链中被异步/捕获处理，不会从旧版 renderIntoDocument 的异步回调中按 React 方式 reject。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMHooks-test.tsx',
    caseNames: [
      'should not bail out when an update is scheduled from within an event handler',
    ],
    reason:
      '旧版 root 在事件处理器触发的 update 刷新时序遵循 Vue 事件与批处理机制，不在旧版 render 入口同步刷新。',
  },
]);

export const REACT_19_EXCLUSIONS = Object.freeze([
  {
    capability: 'document metadata/resources SSR/Float semantics',
    upstream: 'packages/react-dom/src/__tests__/ReactDOMFloat-test.js',
    reason:
      'Client-side resource hints (including imageSrcSet/dedupe parity and stylesheet/script/modulepreload short-circuiting), document metadata hoisting, client duplicate/adoption reuse, stylesheet load-blocking Suspense (initial load, error recovery, Transition retention), and link transition error diagnostics are implemented for common client paths. Fizz/SSR hoisting, hydration preload/mismatch matching, shadowRoot/svg/noscript hoist exceptions, and full upstream warning parity remain out of scope.',
  },
  {
    capability: 'hydration mismatch diff diagnostics',
    upstream: 'packages/react-dom/src/__tests__/ReactDOMHydrationDiff-test.js',
    reason:
      'Client hydration diagnostics compare server snapshots against the rendered client tree for text, attribute/prop, missing-node and extra-node mismatches, emit React-style Warning messages and forward recoverable errors to onRecoverableError (covered by vuact-hydration-diagnostics.test.ts). Full ReactDOMHydrationDiff snapshot parity, Suspense/selective hydration recovery, and Fizz server diff stacks remain out of scope.',
  },
  {
    capability: 'RSC, gesture ViewTransition, and Fizz streaming resume',
    upstream: 'multiple React 19.3.1 suites',
    reason:
      'React 19 public export symbols are aligned; client root error callbacks/useId format, Activity DOM visibility/hidden effects, Fragment refs/FragmentInstance client DOM semantics, ViewTransition client callbacks/classes/startViewTransition integration, ViewTransition SSR/Fizz annotations and streaming reveal styles, and Node static Fizz prerender/abort semantics are implemented with documented exceptions. Gesture ViewTransition, RSC/Flight, Fizz streaming retry scripts, resume/postponed state and incremental segment replay semantics remain out of scope.',
  },
]);
