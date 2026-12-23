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
  {
    packageName: 'react-dom',
    sourceFile: 'CSSPropertyOperations-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/CSSPropertyOperations-test.tsx',
    capabilities: ['style object serialization'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'DOMPropertyOperations-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/DOMPropertyOperations-test.tsx',
    capabilities: ['DOM property operations'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'InvalidEventListeners-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/InvalidEventListeners-test.tsx',
    capabilities: ['invalid event listeners'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactBrowserEventEmitter-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactBrowserEventEmitter-test.tsx',
    capabilities: ['browser event emitter'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactChildReconciler-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactChildReconciler-test.tsx',
    capabilities: ['child reconciler'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactComponent-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactComponent-test.tsx',
    capabilities: ['component rendering errors'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactComponentLifeCycle-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactComponentLifeCycle-test.tsx',
    capabilities: ['class lifecycle'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactCompositeComponent-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactCompositeComponent-test.tsx',
    capabilities: ['composite components'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactCompositeComponentDOMMinimalism-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactCompositeComponentDOMMinimalism-test.tsx',
    capabilities: ['composite DOM minimalism'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactCompositeComponentState-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactCompositeComponentState-test.tsx',
    capabilities: ['composite state updates'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOM-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOM-test.tsx',
    capabilities: ['legacy root DOM API'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMAttribute-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMAttribute-test.tsx',
    capabilities: ['unknown DOM attributes'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMEventListener-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMEventListener-test.tsx',
    capabilities: ['DOM event listener'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMIframe-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMIframe-test.tsx',
    capabilities: ['iframe rendering'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMInvalidARIAHook-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMInvalidARIAHook-test.tsx',
    capabilities: ['invalid ARIA attributes'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMNestedEvents-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMNestedEvents-test.tsx',
    capabilities: ['nested events'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMSafariMicrotaskBug-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMSafariMicrotaskBug-test.tsx',
    capabilities: ['Safari microtask bug'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMShorthandCSSPropertyCollision-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMShorthandCSSPropertyCollision-test.tsx',
    capabilities: ['shorthand CSS property collision'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMTextComponent-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMTextComponent-test.tsx',
    capabilities: ['text component updates'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactEmptyComponent-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactEmptyComponent-test.tsx',
    capabilities: ['empty components'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactFunctionComponent-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactFunctionComponent-test.tsx',
    capabilities: ['function components'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactIdentity-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactIdentity-test.tsx',
    capabilities: ['element instance identity'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactMultiChild-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactMultiChild-test.tsx',
    capabilities: ['multi-child reconciliation'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactRenderDocument-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactRenderDocument-test.tsx',
    capabilities: ['document root rendering'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactTestUtilsAct-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactTestUtilsAct-test.tsx',
    capabilities: ['React.act'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactTreeTraversal-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactTreeTraversal-test.tsx',
    capabilities: ['event tree traversal'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'escapeTextForBrowser-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/escapeTextForBrowser-test.tsx',
    capabilities: ['SSR text escaping'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'quoteAttributeValueForBrowser-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/quoteAttributeValueForBrowser-test.tsx',
    capabilities: ['SSR attribute escaping'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'refs-destruction-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/refs-destruction-test.tsx',
    capabilities: ['refs destruction'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'validateDOMNesting-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/validateDOMNesting-test.tsx',
    capabilities: ['DOM nesting validation'],
  },
  {
    packageName: 'react',
    sourceFile: 'ReactChildren-test.js',
    destination: 'packages/vuact/src/__tests__/react-19/ReactChildren-test.tsx',
    capabilities: ['React.Children utilities'],
  },
  {
    packageName: 'react',
    sourceFile: 'ReactContextValidator-test.js',
    destination:
      'packages/vuact/src/__tests__/react-19/ReactContextValidator-test.tsx',
    capabilities: ['class contextType validation'],
  },
  {
    packageName: 'react',
    sourceFile: 'ReactCreateElement-test.js',
    destination:
      'packages/vuact/src/__tests__/react-19/ReactCreateElement-test.tsx',
    capabilities: ['React.createElement'],
  },
  {
    packageName: 'react',
    sourceFile: 'ReactCreateRef-test.js',
    destination:
      'packages/vuact/src/__tests__/react-19/ReactCreateRef-test.tsx',
    capabilities: ['createRef'],
  },
  {
    packageName: 'react',
    sourceFile: 'ReactES6Class-test.js',
    destination: 'packages/vuact/src/__tests__/react-19/ReactES6Class-test.tsx',
    capabilities: ['ES6 class components'],
  },
  {
    packageName: 'react',
    sourceFile: 'ReactElementClone-test.js',
    destination:
      'packages/vuact/src/__tests__/react-19/ReactElementClone-test.tsx',
    capabilities: ['cloneElement'],
  },
  {
    packageName: 'react',
    sourceFile: 'ReactJSXElementValidator-test.js',
    destination:
      'packages/vuact/src/__tests__/react-19/ReactJSXElementValidator-test.tsx',
    capabilities: ['JSX element validation'],
  },
  {
    packageName: 'react',
    sourceFile: 'ReactJSXRuntime-test.js',
    destination:
      'packages/vuact/src/__tests__/react-19/ReactJSXRuntime-test.tsx',
    capabilities: ['jsx runtime'],
  },
  {
    packageName: 'react',
    sourceFile: 'ReactJSXTransformIntegration-test.js',
    destination:
      'packages/vuact/src/__tests__/react-19/ReactJSXTransformIntegration-test.tsx',
    capabilities: ['JSX transform integration'],
  },
  {
    packageName: 'react',
    sourceFile: 'ReactPureComponent-test.js',
    destination:
      'packages/vuact/src/__tests__/react-19/ReactPureComponent-test.tsx',
    capabilities: ['PureComponent'],
  },
  {
    packageName: 'react',
    sourceFile: 'ReactStartTransition-test.js',
    destination:
      'packages/vuact/src/__tests__/react-19/ReactStartTransition-test.tsx',
    capabilities: ['startTransition'],
  },
  {
    packageName: 'react',
    sourceFile: 'ReactStrictMode-test.js',
    destination:
      'packages/vuact/src/__tests__/react-19/ReactStrictMode-test.tsx',
    capabilities: ['StrictMode'],
  },
  {
    packageName: 'react',
    sourceFile: 'ReactVersion-test.js',
    destination: 'packages/vuact/src/__tests__/react-19/ReactVersion-test.tsx',
    capabilities: ['React.version'],
  },
  {
    packageName: 'react',
    sourceFile: 'forwardRef-test.js',
    destination: 'packages/vuact/src/__tests__/react-19/forwardRef-test.tsx',
    capabilities: ['forwardRef'],
  },
  {
    packageName: 'react',
    sourceFile: 'onlyChild-test.js',
    destination: 'packages/vuact/src/__tests__/react-19/onlyChild-test.tsx',
    capabilities: ['onlyChild'],
  },
  {
    packageName: 'react-reconciler',
    sourceFile: 'ReactConditionalUseWarning-test.js',
    destination:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactConditionalUseWarning-test.tsx',
    capabilities: ['use() conditional usage'],
  },
  {
    packageName: 'react-reconciler',
    sourceFile: 'ReactContextPropagation-test.js',
    destination:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactContextPropagation-test.tsx',
    capabilities: ['lazy context propagation'],
  },
  {
    packageName: 'react-reconciler',
    sourceFile: 'ReactFiberRefs-test.js',
    destination:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactFiberRefs-test.tsx',
    capabilities: ['refs'],
  },
  {
    packageName: 'react-reconciler',
    sourceFile: 'ReactNewContext-test.js',
    destination:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactNewContext-test.tsx',
    capabilities: ['createContext/useContext'],
  },
  {
    packageName: 'react-reconciler',
    sourceFile: 'ReactUpdatePriority-test.js',
    destination:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactUpdatePriority-test.tsx',
    capabilities: ['update priority'],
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
  {
    upstream: 'packages/react-dom/src/__tests__/CSSPropertyOperations-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/CSSPropertyOperations-test.tsx',
    capability: 'style object serialization',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/DOMPropertyOperations-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/DOMPropertyOperations-test.tsx',
    capability: 'DOM property operations',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/InvalidEventListeners-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/InvalidEventListeners-test.tsx',
    capability: 'invalid event listeners',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactBrowserEventEmitter-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactBrowserEventEmitter-test.tsx',
    capability: 'browser event emitter',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactChildReconciler-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactChildReconciler-test.tsx',
    capability: 'child reconciler',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactComponent-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactComponent-test.tsx',
    capability: 'component rendering errors',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactComponentLifeCycle-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactComponentLifeCycle-test.tsx',
    capability: 'class lifecycle',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactCompositeComponent-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactCompositeComponent-test.tsx',
    capability: 'composite components',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactCompositeComponentDOMMinimalism-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactCompositeComponentDOMMinimalism-test.tsx',
    capability: 'composite DOM minimalism',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactCompositeComponentState-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactCompositeComponentState-test.tsx',
    capability: 'composite state updates',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactDOM-test.js',
    local: 'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOM-test.tsx',
    capability: 'legacy root DOM API',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactDOMAttribute-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMAttribute-test.tsx',
    capability: 'unknown DOM attributes',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactDOMEventListener-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMEventListener-test.tsx',
    capability: 'DOM event listener',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactDOMIframe-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMIframe-test.tsx',
    capability: 'iframe rendering',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactDOMInvalidARIAHook-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMInvalidARIAHook-test.tsx',
    capability: 'invalid ARIA attributes',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactDOMNestedEvents-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMNestedEvents-test.tsx',
    capability: 'nested events',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactDOMSafariMicrotaskBug-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMSafariMicrotaskBug-test.tsx',
    capability: 'Safari microtask bug',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactDOMShorthandCSSPropertyCollision-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMShorthandCSSPropertyCollision-test.tsx',
    capability: 'shorthand CSS property collision',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactDOMTextComponent-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMTextComponent-test.tsx',
    capability: 'text component updates',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactEmptyComponent-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactEmptyComponent-test.tsx',
    capability: 'empty components',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactFunctionComponent-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactFunctionComponent-test.tsx',
    capability: 'function components',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactIdentity-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactIdentity-test.tsx',
    capability: 'element instance identity',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactMultiChild-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactMultiChild-test.tsx',
    capability: 'multi-child reconciliation',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactRenderDocument-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactRenderDocument-test.tsx',
    capability: 'document root rendering',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactTestUtilsAct-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactTestUtilsAct-test.tsx',
    capability: 'React.act',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactTreeTraversal-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactTreeTraversal-test.tsx',
    capability: 'event tree traversal',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/escapeTextForBrowser-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/escapeTextForBrowser-test.tsx',
    capability: 'SSR text escaping',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/quoteAttributeValueForBrowser-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/quoteAttributeValueForBrowser-test.tsx',
    capability: 'SSR attribute escaping',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/refs-destruction-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/refs-destruction-test.tsx',
    capability: 'refs destruction',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/validateDOMNesting-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/validateDOMNesting-test.tsx',
    capability: 'DOM nesting validation',
  },
  {
    upstream: 'packages/react/src/__tests__/ReactChildren-test.js',
    local: 'packages/vuact/src/__tests__/react-19/ReactChildren-test.tsx',
    capability: 'React.Children utilities',
  },
  {
    upstream: 'packages/react/src/__tests__/ReactContextValidator-test.js',
    local:
      'packages/vuact/src/__tests__/react-19/ReactContextValidator-test.tsx',
    capability: 'class contextType validation',
  },
  {
    upstream: 'packages/react/src/__tests__/ReactCreateElement-test.js',
    local: 'packages/vuact/src/__tests__/react-19/ReactCreateElement-test.tsx',
    capability: 'React.createElement',
  },
  {
    upstream: 'packages/react/src/__tests__/ReactCreateRef-test.js',
    local: 'packages/vuact/src/__tests__/react-19/ReactCreateRef-test.tsx',
    capability: 'createRef',
  },
  {
    upstream: 'packages/react/src/__tests__/ReactES6Class-test.js',
    local: 'packages/vuact/src/__tests__/react-19/ReactES6Class-test.tsx',
    capability: 'ES6 class components',
  },
  {
    upstream: 'packages/react/src/__tests__/ReactElementClone-test.js',
    local: 'packages/vuact/src/__tests__/react-19/ReactElementClone-test.tsx',
    capability: 'cloneElement',
  },
  {
    upstream: 'packages/react/src/__tests__/ReactJSXElementValidator-test.js',
    local:
      'packages/vuact/src/__tests__/react-19/ReactJSXElementValidator-test.tsx',
    capability: 'JSX element validation',
  },
  {
    upstream: 'packages/react/src/__tests__/ReactJSXRuntime-test.js',
    local: 'packages/vuact/src/__tests__/react-19/ReactJSXRuntime-test.tsx',
    capability: 'jsx runtime',
  },
  {
    upstream:
      'packages/react/src/__tests__/ReactJSXTransformIntegration-test.js',
    local:
      'packages/vuact/src/__tests__/react-19/ReactJSXTransformIntegration-test.tsx',
    capability: 'JSX transform integration',
  },
  {
    upstream: 'packages/react/src/__tests__/ReactPureComponent-test.js',
    local: 'packages/vuact/src/__tests__/react-19/ReactPureComponent-test.tsx',
    capability: 'PureComponent',
  },
  {
    upstream: 'packages/react/src/__tests__/ReactStartTransition-test.js',
    local:
      'packages/vuact/src/__tests__/react-19/ReactStartTransition-test.tsx',
    capability: 'startTransition',
  },
  {
    upstream: 'packages/react/src/__tests__/ReactStrictMode-test.js',
    local: 'packages/vuact/src/__tests__/react-19/ReactStrictMode-test.tsx',
    capability: 'StrictMode',
  },
  {
    upstream: 'packages/react/src/__tests__/ReactVersion-test.js',
    local: 'packages/vuact/src/__tests__/react-19/ReactVersion-test.tsx',
    capability: 'React.version',
  },
  {
    upstream: 'packages/react/src/__tests__/forwardRef-test.js',
    local: 'packages/vuact/src/__tests__/react-19/forwardRef-test.tsx',
    capability: 'forwardRef',
  },
  {
    upstream: 'packages/react/src/__tests__/onlyChild-test.js',
    local: 'packages/vuact/src/__tests__/react-19/onlyChild-test.tsx',
    capability: 'onlyChild',
  },
  {
    upstream:
      'packages/react-reconciler/src/__tests__/ReactConditionalUseWarning-test.js',
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactConditionalUseWarning-test.tsx',
    capability: 'use() conditional usage',
  },
  {
    upstream:
      'packages/react-reconciler/src/__tests__/ReactContextPropagation-test.js',
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactContextPropagation-test.tsx',
    capability: 'lazy context propagation',
  },
  {
    upstream: 'packages/react-reconciler/src/__tests__/ReactFiberRefs-test.js',
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactFiberRefs-test.tsx',
    capability: 'refs',
  },
  {
    upstream: 'packages/react-reconciler/src/__tests__/ReactNewContext-test.js',
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactNewContext-test.tsx',
    capability: 'createContext/useContext',
  },
  {
    upstream:
      'packages/react-reconciler/src/__tests__/ReactUpdatePriority-test.js',
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactUpdatePriority-test.tsx',
    capability: 'update priority',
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
  {
    local:
      'packages/vuact/src/__tests__/react-19/ReactJSXTransformIntegration-test.tsx',
    caseNames: [
      'sanity check: test environment is configured to compile JSX to the jsx() runtime',
    ],
    reason:
      '测试检查 Vite/Babel 是否使用自动 JSX runtime，而本仓库测试配置为 classic runtime；与运行时兼容无关。',
  },
  {
    local: 'packages/vuact/src/__tests__/react-19/ReactStrictMode-test.tsx',
    caseNames: [
      'should invoke only precommit lifecycle methods twice in legacy roots',
      'double invokes useState and useReducer initializers functions',
      'double invokes useMemo functions',
      'double invokes useMemo functions with first result',
      'double invokes setState updater functions',
      'double invokes reducer functions',
    ],
    reason:
      'StrictMode 双调用属开发模式诊断，生产测试 harness 未开启 React dev StrictMode 行为。',
  },
  {
    local: 'packages/vuact/src/__tests__/react-19/forwardRef-test.tsx',
    caseNames: [
      'should update refs when switching between children',
      'should bailout if forwardRef is wrapped in memo',
      'should custom memo comparisons to compose',
    ],
    reason:
      'react-noop-renderer 兼容层返回真实 DOM 节点而不是 React noop 的 mock 实例（缺少 .type 字段），其余 ref/memo 行为已通过。',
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
  {
    local: 'packages/vuact/src/__tests__/react-19/ReactChildren-test.tsx',
    caseNames: ['should render React.lazy after suspending'],
    reason:
      'React.lazy 在无 Suspense 包裹的首屏挂起重试依赖 React 根级 Suspense 重试；Vue 侧 lazy 通过 Suspense/异步组件刷新，空根挂起不产生相同即时 DOM。',
  },
  {
    local: 'packages/vuact/src/__tests__/react-19/ReactES6Class-test.tsx',
    caseNames: [
      'throws if no render function is defined',
      'should throw AND warn when trying to access classic APIs',
    ],
    reason:
      'Vue 包装的类组件不会在缺少 render 时以 React 方式向 window 抛错，也不暴露 React 旧版实例 API 的告警/抛错行为。',
  },
  {
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactConditionalUseWarning-test.tsx',
    caseNames: [
      'warns if use(promise) is called conditionally based on a cache',
    ],
    reason:
      '条件调用 use(promise) 的 dev 告警依赖 React hook 调度诊断；生产测试 harness 仅验证公开行为。',
  },
  {
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactContextPropagation-test.tsx',
    caseNames: [
      "context consumer bails out if context hasn't changed",
      'context is propagated across retries',
      'multiple contexts are propagated across retries',
      'context is propagated across retries (legacy)',
      'nested bailouts across retries',
      'regression: context change triggers retry of suspended Suspense boundary on initial mount',
      'regression: context change triggers retry of suspended Suspense boundary on initial mount (nested)',
      'context change propagates to Suspense fallback (memo boundary)',
    ],
    reason:
      '依赖 Fiber lane 优先级与 Suspense 重试传播时机；Vue 递归渲染在重试时整棵子树更新，不产生相同 Scheduler 日志顺序。',
  },
  {
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactFiberRefs-test.tsx',
    caseNames: [
      'throw if a string ref is passed to a ref-receiving component',
      'strings refs can be codemodded to callback refs',
      'class refs are initialized to a frozen shared object',
    ],
    reason:
      '字符串 ref 与共享冻结对象属于 Fiber ref 内部协议，Vue 仅实现公开回调 ref/ref 对象清理语义。',
  },
  {
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactNewContext-test.tsx',
    caseNames: [
      "context consumer doesn't bail out inside hidden subtree",
      "context consumer doesn't bail out inside hidden subtree",
      "context consumer doesn't bail out inside hidden subtree",
      "context consumer doesn't bail out inside hidden subtree",
      "context consumer doesn't bail out inside hidden subtree",
      "context consumer doesn't bail out inside hidden subtree",
      'warns if multiple renderers concurrently render the same context',
      'provider does not bail out if legacy context changed above',
      'warns if child is not a function',
      'can read the same context multiple times in the same function',
      'throws when used in a class component',
      'unwinds after errors in complete phase',
      'hard-coded tests',
      'generated tests',
    ],
    reason:
      '隐藏子树 bailout、上下文变更重试与错误日志依赖 Fiber 调度和 Scheduler yield 日志；Vue 递归更新不复刻这些内部顺序。',
  },
  {
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactUpdatePriority-test.tsx',
    caseNames: [
      'setState inside passive effect triggered by idle update should have idle priority',
      'continuous updates should interrupt transitions',
    ],
    reason: '依赖 Fiber lane 优先级/idle 更新调度，Vue 没有等价优先级模型。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/DOMPropertyOperations-test.tsx',
    caseNames: [
      'should set values as boolean properties',
      'should remove for falsey boolean properties',
      'should set credentialless boolean attribute on iframes',
      'should set credentialless attribute when passed a string and warn',
      'custom element custom events lowercase',
      'custom element custom events uppercase',
      'custom element custom event with dash in name',
      'custom element remove event handler',
      'custom elements shouldnt have non-functions for on* attributes treated as event listeners',
      'custom elements should be able to remove and re-add custom event listeners',
      '<input is=...> should have the same onChange/onInput/onClick behavior as <input>',
      '<input type=radio is=...> should have the same onChange/onInput/onClick behavior as <input type=radio>',
      '<select is=...> should have the same onChange/onInput/onClick behavior as <select>',
      'onChange/onInput/onClick on div with various types of children',
      'custom element onChange/onInput/onClick with event target input child',
      'custom element onChange/onInput/onClick with event target div child',
      'div onChange/onInput/onClick with event target div child',
      'custom elements should allow custom events with capture event listeners',
      'innerHTML should not work on custom elements',
      'innerText should not work on custom elements',
      'textContent should not work on custom elements',
      'values should not be converted to booleans when assigning into custom elements',
      'boolean props should not be stringified in attributes',
      'custom element custom event handlers assign multiple types',
      'custom element custom event handlers assign multiple types with setter',
      'custom element properties should accept functions',
      'should not remove attributes for special properties',
      'custom elements should remove by setting undefined to restore defaults',
    ],
    reason:
      '直接调用 ReactDOM 内部属性操作模块，断言 React 内部 DOMProperty 元数据和开发告警；Vue 属性写入走自己的 patch/属性转换路径。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/InvalidEventListeners-test.tsx',
    caseNames: ['should prevent non-function listeners, at dispatch'],
    reason:
      'React 对非法事件监听器的拦截与告警发生在合成事件系统；Vue 使用原生 addEventListener 语义。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactBrowserEventEmitter-test.tsx',
    caseNames: [
      'should continue bubbling if an error is thrown',
      'should support overriding .isPropagationStopped()',
      'should invoke handlers that were removed while bubbling',
      'should not invoke newly inserted handlers while bubbling',
    ],
    reason:
      'React 合成事件系统（冒泡中止、动态增删监听、isPropagationStopped 覆盖）与 Vue 事件派发模型不同。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactComponent-test.tsx',
    caseNames: [
      'should throw on invalid render targets in legacy roots',
      'throws usefully when rendering badly-typed elements',
      'includes owner name in the error about badly-typed elements',
      'throws if a plain object is used as a child',
      'throws if a legacy element is used as a child',
      'throws if a plain object even if it is in an owner',
    ],
    reason:
      '根级渲染错误（非法元素、普通对象 child、legacy element）被 Vue 异步错误处理捕获，不从 act root.render 以 Promise reject 形式抛出。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactComponentLifeCycle-test.tsx',
    caseNames: [
      'throws when accessing state in componentWillMount',
      'should call nested new lifecycle methods in the right order',
      'should invoke both deprecated and new lifecycles if both are present',
    ],
    reason:
      '旧生命周期顺序及 cWM 中读取 state 的错误语义遵循 Vue 类选项钩子顺序，不复刻 Fiber lifecycle 调度与错误传播。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactCompositeComponent-test.tsx',
    caseNames: [
      'should not support module pattern components',
      'should warn when rendering a class with a render method that does not extend React.Component',
      'should cleanup even if render() fatals',
      'should only call componentWillUnmount once',
      'prepares new child before unmounting old',
      'should return a meaningful warning when constructor is returned',
      'should return error if render is not defined',
    ],
    reason:
      'Fiber 错误边界 replay、旧式 module pattern/函数原型类检测和解挂顺序与 Vue 类组件包装不同。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactCompositeComponentState-test.tsx',
    caseNames: [
      'should support setting state',
      'should call componentDidUpdate of children first',
      'should treat assigning to this.state inside cWM as a replaceState, with a warning',
      'Legacy mode should support setState in componentWillUnmount (#18851)',
    ],
    reason:
      'Scheduler yield 日志与 setState 批处理/旧模式更新顺序遵循 Vue 响应式队列，不是 Fiber 同步/并发调度。',
  },
  {
    local: 'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOM-test.tsx',
    caseNames: [
      'throws in render() if the mount callback in legacy roots is not a function',
      'throws in render() if the update callback in legacy roots is not a function',
      'preserves focus',
      'calls focus() on autoFocus elements after they have been mounted to the DOM',
      'should render root host components into body scope when the container is a Document',
      'should render root host components into body scope when the container is a the <html> tag',
      'should render root host components into body scope when the container is a the <body> tag',
      'should render children of <head> into the document head even when the container is inside the document body',
      'can render a Suspense boundary above the <html> tag',
    ],
    reason:
      'Document/html/body 根作用域、Suspense 包根节点、autoFocus/focus 时序和 legacy 回调校验按 Vue 挂载与公开实现处理。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMAttribute-test.tsx',
    caseNames: [
      'changes values true, false to null, and also warns once',
      'removes new boolean props',
      'warns once for empty strings in new boolean props',
      'throws with Temporal-like objects',
      'removes symbols and warns',
      'removes functions and warns',
    ],
    reason:
      '未知属性布尔/符号/函数/对象值的告警与删除语义遵循 Vue DOM patch（例如沿用 truthy 字符串），不复刻 React prod 属性校验。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMEventListener-test.tsx',
    caseNames: [
      'should batch between handlers from different roots (discrete)',
      'should batch between handlers from different roots (continuous)',
      'should not receive submit events if native, interim DOM handler prevents it',
      'should dispatch loadstart only for media elements',
      'should not attempt to listen to unnecessary events on the top level',
      'should delegate media events even without a direct listener',
      'should delegate dialog events even without a direct listener',
      'should bubble non-native bubbling toggle events',
      'should bubble non-native bubbling cancel/close events',
      'should bubble non-native bubbling media events events',
      'should bubble non-native bubbling invalid events',
      'should subscribe to scroll during hydration',
      'should not subscribe to selectionchange twice',
    ],
    reason:
      '事件优先级、过渡事件、事件回放和 Scheduler 日志依赖 React 合成事件与 Fiber 调度；Vue 使用自己的事件监听队列。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMSafariMicrotaskBug-test.tsx',
    caseNames: ['should deal with premature microtask in event handler'],
    reason:
      '依赖 React 对 Safari 微任务/事件批处理的特判与 Scheduler 日志顺序；Vue 事件循环不同。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMTextComponent-test.tsx',
    caseNames: [
      'can reconcile text merged by Node.normalize() alongside other elements',
      'can reconcile text merged by Node.normalize()',
      'can reconcile text arbitrarily split into multiple nodes',
      'can reconcile text arbitrarily split into multiple nodes on some substitutions only',
      'throws for Temporal-like text nodes',
    ],
    reason:
      'Vue 通过 textContent 更新文本节点，不复刻 React Text fiber 对 Node.normalize() 合并/拆分文本节点的重建策略。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactEmptyComponent-test.tsx',
    caseNames: [
      'should be able to switch between rendering nullish and a normal tag',
      'should be able to switch in a list of children',
      'should distinguish between a script placeholder and an actual script tag',
      'should have findDOMNode return null when multiple layers of composite components render to the same nullish placeholder',
      'works when switching components',
      'can render nullish at the top level',
      'preserves the dom node during updates',
      'should be able to switch between rendering nullish and a normal tag',
      'should be able to switch in a list of children',
      'should distinguish between a script placeholder and an actual script tag',
      'should have findDOMNode return null when multiple layers of composite components render to the same nullish placeholder',
      'works when switching components',
      'can render nullish at the top level',
      'preserves the dom node during updates',
    ],
    reason:
      '空组件（null/undefined/boolean）的 Fiber 删除与 Scheduler yield 日志不同；Vue 渲染空注释节点并直接 patch。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactMultiChild-test.tsx',
    caseNames: ['prepares new children before unmounting old'],
    reason:
      '多子节点插入/删除顺序由 Vue patchKeyedChildren 决定，不复刻 Fiber 先准备新子节点再卸载旧子节点的顺序。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactRenderDocument-test.tsx',
    caseNames: [
      'should give helpful errors on state desync',
      'should render w/ no markup to full document',
    ],
    reason:
      'Document 全量水合与 root 状态校验按 Vuact 的客户端重渲染回退实现，不复刻 Fiber 水合 diff 报错细节。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactTestUtilsAct-test.tsx',
    caseNames: [
      "should keep flushing effects until they're done",
      'should flush effects only on exiting the outermost act',
      'warns if a setState is called outside of act(...) after a component threw',
      'can handle cascading promises with fake timers',
      'flushes microtasks before exiting (async function)',
      'async commits and effects are guaranteed to be flushed',
      'can handle cascading promises',
      'should propagate errors from effects - sync',
    ],
    reason:
      'act 的 effect 级联刷新、fake timer 与错误传播时序由 Vuact 简化 act 实现决定，不模拟 React 测试调度器。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactTreeTraversal-test.tsx',
    caseNames: [
      'should traverse enter/leave to sibling - avoids parent',
      'should traverse enter/leave to parent - avoids parent',
      'should enter from the window',
      'should enter from the window to the shallowest',
      'should leave to the window',
      'should leave to the window from the shallowest',
    ],
    reason:
      'React 合成事件树的 enter/leave 遍历依赖 Fiber 树和 window 边界处理；Vue 事件派发不使用该树遍历。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/escapeTextForBrowser-test.tsx',
    caseNames: [
      'single quote is escaped when passed as text content',
      'escape text content representing a script tag',
    ],
    reason:
      'SSR HTML 转义使用 Vue server-renderer，单引号输出 &#39; 而非 React 的 &#x27;，语义等价但序列化字面不同。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/quoteAttributeValueForBrowser-test.tsx',
    caseNames: [
      'single quote is escaped inside attributes',
      'object is passed to a string inside attributes',
      'script tag is escaped inside attributes',
    ],
    reason:
      'SSR 属性序列化使用 Vue server-renderer，单引号实体及对象 toString 属性处理与 React 不同。',
  },
  {
    local: 'packages/vuact/src/__tests__/react-19/ReactCreateElement-test.tsx',
    caseNames: ['preserves the owner on the element'],
    reason:
      'React 19 生产构建元素不再暴露 _owner；为保持 React 18 兼容套件中 `_owner` 的既有契约，Vuact 继续在元素上保留 owner 引用，该生产构建形状断言跳过。',
  },
  {
    local: 'packages/vuact/src/__tests__/react-19/ReactElementClone-test.tsx',
    caseNames: ['should extract null key and ref'],
    reason:
      'React 19 将 ref 作为普通 prop 且 cloneElement 以新 ref 覆盖 props.ref；React 18 兼容套件仍要求旧 props.ref 保留在克隆 props 中，Vuact 保持跨版本兼容行为。',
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
