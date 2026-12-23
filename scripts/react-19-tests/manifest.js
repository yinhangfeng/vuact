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
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMComponent-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMComponent-test.tsx',
    capabilities: ['DOM component props/events/styles'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMFiber-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMFiber-test.tsx',
    capabilities: ['Fiber DOM updates'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMFiberAsync-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMFiberAsync-test.tsx',
    capabilities: ['async DOM updates'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMInput-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMInput-test.tsx',
    capabilities: ['input element compatibility'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMLegacyFiber-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMLegacyFiber-test.tsx',
    capabilities: ['legacy root Fiber behavior'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMNativeEventHeuristic-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMNativeEventHeuristic-test.tsx',
    capabilities: ['native event flush heuristics'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMSelect-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMSelect-test.tsx',
    capabilities: ['select element compatibility'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMServerIntegrationAttributes-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationAttributes-test.tsx',
    capabilities: ['SSR attributes'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMServerIntegrationBasic-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationBasic-test.tsx',
    capabilities: ['SSR basic markup'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMServerIntegrationCheckbox-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationCheckbox-test.tsx',
    capabilities: ['SSR checkbox'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMServerIntegrationClassContextType-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationClassContextType-test.tsx',
    capabilities: ['SSR class contextType'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMServerIntegrationElements-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationElements-test.tsx',
    capabilities: ['SSR elements'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMServerIntegrationFragment-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationFragment-test.tsx',
    capabilities: ['SSR Fragment'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMServerIntegrationHooks-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationHooks-test.tsx',
    capabilities: ['SSR hooks'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMServerIntegrationInput-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationInput-test.tsx',
    capabilities: ['SSR input'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMServerIntegrationLegacyContext-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationLegacyContext-test.tsx',
    capabilities: ['SSR legacy context'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMServerIntegrationModes-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationModes-test.tsx',
    capabilities: ['SSR modes'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMServerIntegrationNewContext-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationNewContext-test.tsx',
    capabilities: ['SSR new context'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMServerIntegrationObject-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationObject-test.tsx',
    capabilities: ['SSR object children'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMServerIntegrationReconnecting-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationReconnecting-test.tsx',
    capabilities: ['SSR reconnecting'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMServerIntegrationRefs-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationRefs-test.tsx',
    capabilities: ['SSR refs'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMServerIntegrationSelect-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationSelect-test.tsx',
    capabilities: ['SSR select'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMServerIntegrationSpecialTypes-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationSpecialTypes-test.tsx',
    capabilities: ['SSR special types'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMServerIntegrationTextarea-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationTextarea-test.tsx',
    capabilities: ['SSR textarea'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMServerIntegrationUntrustedURL-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationUntrustedURL-test.tsx',
    capabilities: ['SSR untrusted URLs'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMServerIntegrationUserInteraction-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationUserInteraction-test.tsx',
    capabilities: ['SSR user interaction'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMTextarea-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMTextarea-test.tsx',
    capabilities: ['textarea element compatibility'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMserverIntegrationProgress-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMserverIntegrationProgress-test.tsx',
    capabilities: ['SSR progress'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactLegacyCompositeComponent-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactLegacyCompositeComponent-test.tsx',
    capabilities: ['legacy composite components'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactLegacyRootWarnings-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactLegacyRootWarnings-test.tsx',
    capabilities: ['legacy root warnings'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactLegacyUpdates-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactLegacyUpdates-test.tsx',
    capabilities: ['legacy root updates'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactMockedComponent-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactMockedComponent-test.tsx',
    capabilities: ['mocked component rendering'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactMountDestruction-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactMountDestruction-test.tsx',
    capabilities: ['mount destruction'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactMultiChildReconcile-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactMultiChildReconcile-test.tsx',
    capabilities: ['multi-child reconciliation'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactServerRenderingBrowser-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactServerRenderingBrowser-test.tsx',
    capabilities: ['browser server rendering'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactStartTransitionMultipleRenderers-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactStartTransitionMultipleRenderers-test.tsx',
    capabilities: ['startTransition multiple renderers'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactTestUtilsActUnmockedScheduler-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactTestUtilsActUnmockedScheduler-test.tsx',
    capabilities: ['act with unmocked scheduler'],
  },

  {
    packageName: 'react-dom',
    sourceFile: 'findDOMNodeFB-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/findDOMNodeFB-test.tsx',
    capabilities: ['findDOMNode compatibility'],
  },
  {
    packageName: 'react-reconciler',
    sourceFile: 'ReactClassComponentPropResolution-test.js',
    destination:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactClassComponentPropResolution-test.tsx',
    capabilities: ['class component prop resolution'],
  },
  {
    packageName: 'react-reconciler',
    sourceFile: 'ReactIsomorphicAct-test.js',
    destination:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactIsomorphicAct-test.tsx',
    capabilities: ['isomorphic act'],
  },
  {
    packageName: 'react-reconciler',
    sourceFile: 'StrictEffectsMode-test.js',
    destination:
      'packages/vuact/src/__tests__/react-reconciler-19/StrictEffectsMode-test.tsx',
    capabilities: ['StrictMode effects'],
  },
  {
    packageName: 'react-reconciler',
    sourceFile: 'ReactActWarnings-test.js',
    destination:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactActWarnings-test.tsx',
    capabilities: ['act warnings'],
  },

  {
    packageName: 'react-reconciler',
    sourceFile: 'ReactDefaultTransitionIndicator-test.js',
    destination:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactDefaultTransitionIndicator-test.tsx',
    capabilities: ['default transition indicator'],
  },

  {
    packageName: 'react-reconciler',
    sourceFile: 'ReactIncremental-test.js',
    destination:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactIncremental-test.tsx',
    capabilities: ['incremental rendering'],
  },

  {
    packageName: 'react-reconciler',
    sourceFile: 'ReactIncrementalErrorReplay-test.js',
    destination:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactIncrementalErrorReplay-test.tsx',
    capabilities: ['incremental host error replay'],
  },

  {
    packageName: 'react-reconciler',
    sourceFile: 'ReactIncrementalScheduling-test.js',
    destination:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactIncrementalScheduling-test.tsx',
    capabilities: ['incremental scheduling'],
  },

  {
    packageName: 'react-reconciler',
    sourceFile: 'ReactIncrementalSideEffects-test.js',
    destination:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactIncrementalSideEffects-test.tsx',
    capabilities: ['incremental side effects'],
  },

  {
    packageName: 'react-reconciler',
    sourceFile: 'ReactIncrementalUpdates-test.js',
    destination:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactIncrementalUpdates-test.tsx',
    capabilities: ['incremental updates'],
  },

  {
    packageName: 'react-reconciler',
    sourceFile: 'ReactNoopRendererAct-test.js',
    destination:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactNoopRendererAct-test.tsx',
    capabilities: ['noop renderer act'],
  },

  {
    packageName: 'react-reconciler',
    sourceFile: 'ReactSchedulerIntegration-test.js',
    destination:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactSchedulerIntegration-test.tsx',
    capabilities: ['scheduler integration'],
  },

  {
    packageName: 'react-reconciler',
    sourceFile: 'ReactSuspenseCallback-test.js',
    destination:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactSuspenseCallback-test.tsx',
    capabilities: ['Suspense callback'],
  },

  {
    packageName: 'react-reconciler',
    sourceFile: 'ReactSuspenseList-test.js',
    destination:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactSuspenseList-test.tsx',
    capabilities: ['SuspenseList reveal ordering'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMFizzServer-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMFizzServer-test.tsx',
    capabilities: [
      'Fizz server rendering',
      'renderToPipeableStream',
      'error escaping',
      'inline script escaping',
    ],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMFizzShellHydration-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMFizzShellHydration-test.tsx',
    capabilities: [
      'Fizz shell hydration',
      'client render fallback',
      'hydration errors',
    ],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactDOMSuspensePlaceholder-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMSuspensePlaceholder-test.tsx',
    capabilities: ['Suspense placeholder fallback'],
  },
  {
    packageName: 'react-dom',
    sourceFile: 'ReactEventIndependence-test.js',
    destination:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactEventIndependence-test.tsx',
    capabilities: ['event handler independence'],
  },
  {
    packageName: 'react-reconciler',
    sourceFile: 'ReactConfigurableErrorLogging-test.js',
    destination:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactConfigurableErrorLogging-test.tsx',
    capabilities: ['configurable error logging'],
  },
  {
    packageName: 'react-reconciler',
    sourceFile: 'ReactFlushSync-test.js',
    destination:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactFlushSync-test.tsx',
    capabilities: ['flushSync'],
  },
  {
    packageName: 'react-reconciler',
    sourceFile: 'ReactSuspenseEffectsSemanticsDOM-test.js',
    destination:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactSuspenseEffectsSemanticsDOM-test.tsx',
    capabilities: ['Suspense DOM effects semantics'],
  },
  {
    packageName: 'react-reconciler',
    sourceFile: 'ReactSuspenseWithNoopRenderer-test.js',
    destination:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactSuspenseWithNoopRenderer-test.tsx',
    capabilities: ['Suspense noop renderer'],
  },
  {
    packageName: 'react-reconciler',
    sourceFile: 'Activity-test.js',
    destination:
      'packages/vuact/src/__tests__/react-reconciler-19/Activity-test.tsx',
    capabilities: ['Activity visibility', 'hidden effects'],
  },
  {
    packageName: 'react-reconciler',
    sourceFile: 'ActivityLegacySuspense-test.js',
    destination:
      'packages/vuact/src/__tests__/react-reconciler-19/ActivityLegacySuspense-test.tsx',
    capabilities: ['Activity legacy Suspense'],
  },
  {
    packageName: 'react-reconciler',
    sourceFile: 'ActivityStrictMode-test.js',
    destination:
      'packages/vuact/src/__tests__/react-reconciler-19/ActivityStrictMode-test.tsx',
    capabilities: ['Activity StrictMode'],
  },
  {
    packageName: 'react-reconciler',
    sourceFile: 'ActivitySuspense-test.js',
    destination:
      'packages/vuact/src/__tests__/react-reconciler-19/ActivitySuspense-test.tsx',
    capabilities: ['Activity Suspense'],
  },
  {
    packageName: 'react-reconciler',
    sourceFile: 'useSyncExternalStore-test.js',
    destination:
      'packages/vuact/src/__tests__/react-reconciler-19/useSyncExternalStore-test.tsx',
    capabilities: ['useSyncExternalStore'],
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
  {
    upstream: 'packages/react-dom/src/__tests__/ReactDOMComponent-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMComponent-test.tsx',
    capability: 'DOM component props/events/styles',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactDOMFiber-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMFiber-test.tsx',
    capability: 'Fiber DOM updates',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactDOMFiberAsync-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMFiberAsync-test.tsx',
    capability: 'async DOM updates',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactDOMInput-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMInput-test.tsx',
    capability: 'input element compatibility',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactDOMLegacyFiber-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMLegacyFiber-test.tsx',
    capability: 'legacy root Fiber behavior',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactDOMNativeEventHeuristic-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMNativeEventHeuristic-test.tsx',
    capability: 'native event flush heuristics',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactDOMSelect-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMSelect-test.tsx',
    capability: 'select element compatibility',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactDOMServerIntegrationAttributes-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationAttributes-test.tsx',
    capability: 'SSR attributes',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactDOMServerIntegrationBasic-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationBasic-test.tsx',
    capability: 'SSR basic markup',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactDOMServerIntegrationCheckbox-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationCheckbox-test.tsx',
    capability: 'SSR checkbox',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactDOMServerIntegrationClassContextType-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationClassContextType-test.tsx',
    capability: 'SSR class contextType',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactDOMServerIntegrationElements-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationElements-test.tsx',
    capability: 'SSR elements',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactDOMServerIntegrationFragment-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationFragment-test.tsx',
    capability: 'SSR Fragment',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactDOMServerIntegrationHooks-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationHooks-test.tsx',
    capability: 'SSR hooks',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactDOMServerIntegrationInput-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationInput-test.tsx',
    capability: 'SSR input',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactDOMServerIntegrationLegacyContext-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationLegacyContext-test.tsx',
    capability: 'SSR legacy context',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactDOMServerIntegrationModes-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationModes-test.tsx',
    capability: 'SSR modes',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactDOMServerIntegrationNewContext-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationNewContext-test.tsx',
    capability: 'SSR new context',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactDOMServerIntegrationObject-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationObject-test.tsx',
    capability: 'SSR object children',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactDOMServerIntegrationReconnecting-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationReconnecting-test.tsx',
    capability: 'SSR reconnecting',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactDOMServerIntegrationRefs-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationRefs-test.tsx',
    capability: 'SSR refs',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactDOMServerIntegrationSelect-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationSelect-test.tsx',
    capability: 'SSR select',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactDOMServerIntegrationSpecialTypes-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationSpecialTypes-test.tsx',
    capability: 'SSR special types',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactDOMServerIntegrationTextarea-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationTextarea-test.tsx',
    capability: 'SSR textarea',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactDOMServerIntegrationUntrustedURL-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationUntrustedURL-test.tsx',
    capability: 'SSR untrusted URLs',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactDOMServerIntegrationUserInteraction-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationUserInteraction-test.tsx',
    capability: 'SSR user interaction',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactDOMTextarea-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMTextarea-test.tsx',
    capability: 'textarea element compatibility',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactDOMserverIntegrationProgress-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMserverIntegrationProgress-test.tsx',
    capability: 'SSR progress',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactLegacyCompositeComponent-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactLegacyCompositeComponent-test.tsx',
    capability: 'legacy composite components',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactLegacyRootWarnings-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactLegacyRootWarnings-test.tsx',
    capability: 'legacy root warnings',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactLegacyUpdates-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactLegacyUpdates-test.tsx',
    capability: 'legacy root updates',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactMockedComponent-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactMockedComponent-test.tsx',
    capability: 'mocked component rendering',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactMountDestruction-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactMountDestruction-test.tsx',
    capability: 'mount destruction',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactMultiChildReconcile-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactMultiChildReconcile-test.tsx',
    capability: 'multi-child reconciliation',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactServerRenderingBrowser-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactServerRenderingBrowser-test.tsx',
    capability: 'browser server rendering',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactStartTransitionMultipleRenderers-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactStartTransitionMultipleRenderers-test.tsx',
    capability: 'startTransition multiple renderers',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactTestUtilsActUnmockedScheduler-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactTestUtilsActUnmockedScheduler-test.tsx',
    capability: 'act with unmocked scheduler',
  },

  {
    upstream: 'packages/react-dom/src/__tests__/findDOMNodeFB-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/findDOMNodeFB-test.tsx',
    capability: 'findDOMNode compatibility',
  },
  {
    upstream:
      'packages/react-reconciler/src/__tests__/ReactClassComponentPropResolution-test.js',
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactClassComponentPropResolution-test.tsx',
    capability: 'class component prop resolution',
  },
  {
    upstream:
      'packages/react-reconciler/src/__tests__/ReactIsomorphicAct-test.js',
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactIsomorphicAct-test.tsx',
    capability: 'isomorphic act',
  },
  {
    upstream:
      'packages/react-reconciler/src/__tests__/StrictEffectsMode-test.js',
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/StrictEffectsMode-test.tsx',
    capability: 'StrictMode effects',
  },
  {
    upstream:
      'packages/react-reconciler/src/__tests__/ReactActWarnings-test.js',
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactActWarnings-test.tsx',
    capability: 'act warnings',
  },

  {
    upstream:
      'packages/react-reconciler/src/__tests__/ReactDefaultTransitionIndicator-test.js',
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactDefaultTransitionIndicator-test.tsx',
    capability: 'default transition indicator',
  },

  {
    upstream:
      'packages/react-reconciler/src/__tests__/ReactIncremental-test.js',
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactIncremental-test.tsx',
    capability: 'incremental rendering',
  },

  {
    upstream:
      'packages/react-reconciler/src/__tests__/ReactIncrementalErrorReplay-test.js',
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactIncrementalErrorReplay-test.tsx',
    capability: 'incremental host error replay',
  },

  {
    upstream:
      'packages/react-reconciler/src/__tests__/ReactIncrementalScheduling-test.js',
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactIncrementalScheduling-test.tsx',
    capability: 'incremental scheduling',
  },

  {
    upstream:
      'packages/react-reconciler/src/__tests__/ReactIncrementalSideEffects-test.js',
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactIncrementalSideEffects-test.tsx',
    capability: 'incremental side effects',
  },

  {
    upstream:
      'packages/react-reconciler/src/__tests__/ReactIncrementalUpdates-test.js',
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactIncrementalUpdates-test.tsx',
    capability: 'incremental updates',
  },

  {
    upstream:
      'packages/react-reconciler/src/__tests__/ReactNoopRendererAct-test.js',
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactNoopRendererAct-test.tsx',
    capability: 'noop renderer act',
  },

  {
    upstream:
      'packages/react-reconciler/src/__tests__/ReactSchedulerIntegration-test.js',
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactSchedulerIntegration-test.tsx',
    capability: 'scheduler integration',
  },

  {
    upstream:
      'packages/react-reconciler/src/__tests__/ReactSuspenseCallback-test.js',
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactSuspenseCallback-test.tsx',
    capability: 'Suspense callback',
  },

  {
    upstream:
      'packages/react-reconciler/src/__tests__/ReactSuspenseList-test.js',
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactSuspenseList-test.tsx',
    capability: 'SuspenseList reveal ordering',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactDOMFizzServer-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMFizzServer-test.tsx',
    capability:
      'Fizz server rendering, renderToPipeableStream, error escaping, inline script escaping',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactDOMFizzShellHydration-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMFizzShellHydration-test.tsx',
    capability:
      'Fizz shell hydration, client render fallback, hydration errors',
  },
  {
    upstream:
      'packages/react-dom/src/__tests__/ReactDOMSuspensePlaceholder-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMSuspensePlaceholder-test.tsx',
    capability: 'Suspense placeholder fallback',
  },
  {
    upstream: 'packages/react-dom/src/__tests__/ReactEventIndependence-test.js',
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactEventIndependence-test.tsx',
    capability: 'event handler independence',
  },
  {
    upstream:
      'packages/react-reconciler/src/__tests__/ReactConfigurableErrorLogging-test.js',
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactConfigurableErrorLogging-test.tsx',
    capability: 'configurable error logging',
  },
  {
    upstream: 'packages/react-reconciler/src/__tests__/ReactFlushSync-test.js',
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactFlushSync-test.tsx',
    capability: 'flushSync',
  },
  {
    upstream:
      'packages/react-reconciler/src/__tests__/ReactSuspenseEffectsSemanticsDOM-test.js',
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactSuspenseEffectsSemanticsDOM-test.tsx',
    capability: 'Suspense DOM effects semantics',
  },
  {
    upstream:
      'packages/react-reconciler/src/__tests__/ReactSuspenseWithNoopRenderer-test.js',
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactSuspenseWithNoopRenderer-test.tsx',
    capability: 'Suspense noop renderer',
  },
  {
    upstream: 'packages/react-reconciler/src/__tests__/Activity-test.js',
    local: 'packages/vuact/src/__tests__/react-reconciler-19/Activity-test.tsx',
    capability: 'Activity visibility, hidden effects',
  },
  {
    upstream:
      'packages/react-reconciler/src/__tests__/ActivityLegacySuspense-test.js',
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ActivityLegacySuspense-test.tsx',
    capability: 'Activity legacy Suspense',
  },
  {
    upstream:
      'packages/react-reconciler/src/__tests__/ActivityStrictMode-test.js',
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ActivityStrictMode-test.tsx',
    capability: 'Activity StrictMode',
  },
  {
    upstream:
      'packages/react-reconciler/src/__tests__/ActivitySuspense-test.js',
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ActivitySuspense-test.tsx',
    capability: 'Activity Suspense',
  },
  {
    upstream:
      'packages/react-reconciler/src/__tests__/useSyncExternalStore-test.js',
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/useSyncExternalStore-test.tsx',
    capability: 'useSyncExternalStore',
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
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMComponent-test.tsx',
    caseNames: [
      'should warn for unknown string event handlers',
      'should warn for unknown function event handlers',
      'throws with Temporal-like objects as style values',
      'should not add an empty src attribute',
      'should not add an empty href attribute',
      'should apply React-specific aliases to HTML elements',
      'should not apply React-specific aliases to custom elements',
      'should reject attribute key injection attack on mount for regular DOM',
      'should reject attribute key injection attack on mount for custom elements',
      'should not incur unnecessary DOM mutations for attributes',
      'should not incur unnecessary DOM mutations for string properties',
      'should not incur unnecessary DOM mutations for controlled string properties',
      'should not update when switching between null/undefined',
      'should throw on children for void elements',
      'should throw on dangerouslySetInnerHTML for void elements',
      'should treat menuitem as a void element but still create the closing tag',
      'should validate against multiple children props',
      'should validate use of dangerouslySetInnerHTM with JSX',
      'should validate use of dangerouslySetInnerHTML with object',
      'should validate against invalid styles',
      'should throw for children on void elements',
      'should warn against children for void elements',
      'should warn against dangerouslySetInnerHTML for void elements',
      'should validate against multiple children props',
      'should validate against invalid styles',
      'should report component containing invalid styles',
      'should properly escape text content and attributes values',
      'should throw when an invalid tag name is used server-side',
      'should throw when an attack vector is used server-side',
      'should throw when an invalid tag name is used',
      'should throw when an attack vector is used',
      'does not assign a boolean custom attributes as a string',
      'does not assign an implicit boolean custom attributes',
      'will not assign a function custom attributes',
      'removes a property when it becomes invalid',
      'should pass objects as attributes if they define toString',
      'allows objects that inherit a custom toString method',
      'does not assign string boolean attributes for custom attributes',
      'the font-face element is not a custom element',
      'the font-face element does not allow unknown boolean values',
      'does not strip unknown boolean attributes',
      'adds onclick handler to elements with onClick prop',
      'adds onclick handler to a portal root',
    ],
    reason:
      'ReactDOMComponent 的 SSR 属性序列化顺序/空属性处理、受控表单校验与 Scheduler yield 日志遵循 Vue server-renderer 与递归 patch，不复刻 Fiber 更新队列。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMFiber-test.tsx',
    caseNames: [
      'renders an empty fragment',
      'should keep track of namespace across portals (simple)',
      'should keep track of namespace across portals (medium)',
      'should keep track of namespace across portals (complex)',
      'should unwind namespaces on uncaught errors',
      'should unwind namespaces on caught errors',
      'should unwind namespaces on caught errors in a portal',
      'should bubble events from the portal to the parent',
      'should not onMouseLeave when staying in the portal',
      'does not fire mouseEnter twice when relatedTarget is the root node',
      'listens to events that do not exist in the Portal subtree',
      'should throw on bad createPortal argument',
      'should not update event handlers until commit',
      'should not warn when rendering into an empty container',
      'should warn when replacing a container which was manually updated outside of React',
      'should render a text component with a text DOM node on the same document as the container',
    ],
    reason:
      '依赖 Fiber 更新批次、组件重渲染顺序与 Scheduler 日志；Vue 响应式更新队列不产生相同内部时序。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMFiberAsync-test.tsx',
    caseNames: [
      'does not perform deferred updates synchronously',
      'Should not flush transition lanes if there is no transition scheduled in popState',
      'transition lane in popState should be allowed to suspend',
      'regression: infinite deferral loop caused by unstable useDeferredValue input',
    ],
    reason:
      '异步并发更新和 Suspense/transition 调度依赖 Fiber lane 与 Scheduler 日志，Vue 使用自己的异步队列。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMInput-test.tsx',
    caseNames: [
      'should properly control a value even if no event listener exists',
      'should control values in reentrant events with different targets',
      'does change the number 2 to "2.0" with no change handler',
      'does change the string "2" to "2.0" with no change handler',
      'changes the number 2 to "2.0" using a change handler',
      'should update `defaultValue` for uncontrolled input',
      'should update `defaultValue` for uncontrolled date/time input',
      'should take `defaultValue` when changing to uncontrolled input',
      'should throw for date inputs if `defaultValue` is an object where valueOf() throws',
      'should throw for text inputs if `defaultValue` is an object where valueOf() throws',
      'should throw for date inputs if `value` is an object where valueOf() throws',
      'should throw for text inputs if `value` is an object where valueOf() throws',
      'should properly control a value of number `0`',
      'should properly control 0.0 for a text input',
      'should properly control 0.0 for a number input',
      'should properly transition from an empty value to 0',
      'should restore uncontrolled inputs to last defaultValue upon reset',
      'should control radio buttons',
      'should hydrate controlled radio buttons',
      'should hydrate uncontrolled radio buttons',
      'should check the correct radio when the selected name moves',
      "shouldn't get tricked by changing radio names, part 2",
      'should control radio buttons if the tree updates during render in legacy mode',
      'should control radio buttons if the tree updates during render (case 2; #26876)',
      'should update defaultValue to empty string',
      'should not warn if radio value changes but never becomes uncontrolled',
      'sets type, step, min, max before value always',
      'resets value of date/time input to fix bugs in iOS Safari',
      'always sets the attribute when values change on text inputs',
      'sets the value attribute on number inputs even when focused',
      'sets the value attribute on number inputs on blur',
      'an uncontrolled number input will not update the value attribute on blur',
      'an uncontrolled text input will not update the value attribute on blur',
      'reverts the value attribute to the initial value',
      'preserves the value property',
      'reverts the value attribute to the initial value',
      'preserves the value property',
      'treats initial Symbol value as an empty string',
      'treats updated Symbol value as an empty string',
      'treats initial Symbol defaultValue as an empty string',
      'treats updated Symbol defaultValue as an empty string',
      'treats initial function value as an empty string',
      'treats updated function value as an empty string',
      'treats initial function defaultValue as an empty string',
      'treats updated function defaultValue as an empty string',
      'should notice input changes when reverting back to original value',
    ],
    reason:
      '受控输入框的变更跟踪、校验告警和焦点/选区恢复细节依赖 ReactDOM 输入系统；Vue 原生 v-model 语义与事件时序不同。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMLegacyFiber-test.tsx',
    caseNames: [
      'finds the DOM Text node of a string child',
      'finds the first child when a component returns a fragment',
      'finds the first child even when fragment is nested',
      'finds the first child even when first child renders null',
      'renders an empty fragment',
      'should unmount empty portal component wherever it appears',
      'should keep track of namespace across portals (simple)',
      'should keep track of namespace across portals (medium)',
      'should keep track of namespace across portals (complex)',
      'should unwind namespaces on uncaught errors',
      'should unwind namespaces on caught errors in a portal',
      'should update portal context if it changes due to setState',
      'findDOMNode should find dom element after expanding a fragment',
      'should bubble events from the portal to the parent',
      'should not onMouseLeave when staying in the portal',
      'does not fire mouseEnter twice when relatedTarget is the root node',
      'listens to events that do not exist in the Portal subtree',
      'should throw on bad createPortal argument',
      'should not update event handlers until commit',
      'should not warn when rendering into an empty container',
      'should warn when replacing a container which was manually updated outside of React',
      'should render a text component with a text DOM node on the same document as the container',
    ],
    reason:
      '旧版根更新队列、回调顺序与生命周期/Scheduler 日志依赖 Fiber 调度，Vue 递归更新不复刻。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMNativeEventHeuristic-test.tsx',
    caseNames: [
      'mouse over should be user-blocking but not discrete',
      'mouse enter should be user-blocking but not discrete',
      'should not flush discrete events at the end of outermost batchedUpdates',
    ],
    reason:
      '离散事件优先级和同步 flush 规则依赖 React 合成事件与 Fiber 事件优先级，Vue 事件循环不同。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMSelect-test.tsx',
    caseNames: [
      'should allow setting `defaultValue`',
      'should not control when using `defaultValue`',
      'should allow setting `defaultValue` with multiple',
      'should allow setting `value` with multiple',
      'should allow setting `value` to __proto__ with multiple',
      'should reset child options selected when they are changed and `value` is set',
      'should allow switching to multiple',
      'should allow switching from multiple',
      'does not select an item when size is initially set to greater than 1',
      'should remember value when switching to uncontrolled',
      'should remember updated value when switching to uncontrolled',
      'should not control defaultValue if re-adding options',
      'treats initial Symbol value as missing',
      'treats updated Symbol value as missing',
      'treats initial Symbol defaultValue as an empty string',
      'treats updated Symbol defaultValue as an empty string',
      'treats initial function value as missing',
      'treats initial function defaultValue as an empty string',
      'treats updated function value as an empty string',
      'treats updated function defaultValue as an empty string',
      'throws when given a Temporal.PlainDate-like value (select)',
      'throws when given a Temporal.PlainDate-like value (option)',
      'throws when given a Temporal.PlainDate-like value (both)',
      'throws with updated Temporal.PlainDate-like value (select)',
      'throws with updated Temporal.PlainDate-like value (option)',
      'throws with updated Temporal.PlainDate-like value (both)',
      'throws when given a Temporal.PlainDate-like defaultValue (select)',
      'throws when given a Temporal.PlainDate-like defaultValue (option)',
      'throws when given a Temporal.PlainDate-like defaultValue (both)',
      'throws with updated Temporal.PlainDate-like defaultValue (select)',
      'throws with updated Temporal.PlainDate-like defaultValue (both)',
    ],
    reason:
      'select 多选/受控值恢复与变更告警遵循 Vue patch 和原生 select 行为，不复刻 ReactDOMSelect 的 Fiber 状态跟踪。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationAttributes-test.tsx',
    caseNames: [
      'renders empty src on img with server string render',
      'renders empty src on img with server stream render',
      'renders empty src on img with clean client render',
      'renders empty src on img with client render on top of good server markup',
      'renders empty href on base tags as null with server string render',
      'renders empty href on base tags as null with server stream render',
      'renders empty href on base tags as null with clean client render',
      'renders empty href on base tags as null with client render on top of good server markup',
      'renders empty href on area tags as null with server string render',
      'renders empty href on area tags as null with server stream render',
      'renders empty href on area tags as null with clean client render',
      'renders empty href on area tags as null with client render on top of good server markup',
      'renders empty href on link tags as null with server string render',
      'renders empty href on link tags as null with server stream render',
      'renders empty href on link tags as null with clean client render',
      'renders empty href on link tags as null with client render on top of good server markup',
      'renders no string prop with true value with server string render',
      'renders no string prop with true value with server stream render',
      'renders no string prop with true value with clean client render',
      'renders no string prop with true value with client render on top of good server markup',
      'renders no string prop with false value with server string render',
      'renders no string prop with false value with server stream render',
      'renders no string prop with false value with clean client render',
      'renders no string prop with false value with client render on top of good server markup',
      'renders no string prop with function value with clean client render',
      'renders no string prop with symbol value with clean client render',
      'renders boolean prop with self value with server string render',
      'renders boolean prop with self value with server stream render',
      'renders boolean prop with self value with client render on top of good server markup',
      'renders boolean prop with "" value with server string render',
      'renders boolean prop with "" value with server stream render',
      'renders boolean prop with "" value with clean client render',
      'renders boolean prop with "" value with client render on top of good server markup',
      'renders boolean prop with string value with server string render',
      'renders boolean prop with string value with server stream render',
      'renders boolean prop with string value with client render on top of good server markup',
      'renders boolean prop with array value with server string render',
      'renders boolean prop with array value with server stream render',
      'renders boolean prop with array value with client render on top of good server markup',
      'renders boolean prop with object value with server string render',
      'renders boolean prop with object value with server stream render',
      'renders boolean prop with object value with client render on top of good server markup',
      'renders no boolean prop with function value with clean client render',
      'renders no boolean prop with symbol value with clean client render',
      'renders credentialless prop with true value with server string render',
      'renders credentialless prop with true value with server stream render',
      'renders credentialless prop with true value with clean client render',
      'renders credentialless prop with true value with client render on top of good server markup',
      'renders credentialless prop with false value with server string render',
      'renders credentialless prop with false value with server stream render',
      'renders credentialless prop with false value with clean client render',
      'renders credentialless prop with false value with client render on top of good server markup',
      'renders download prop with true value with server string render',
      'renders download prop with true value with server stream render',
      'renders download prop with true value with clean client render',
      'renders download prop with true value with client render on top of good server markup',
      'renders download prop with false value with server string render',
      'renders download prop with false value with server stream render',
      'renders download prop with false value with clean client render',
      'renders download prop with false value with client render on top of good server markup',
      'renders no download prop with function value with clean client render',
      'renders no download prop with symbol value with clean client render',
      'renders no className prop with true value with server string render',
      'renders no className prop with true value with server stream render',
      'renders no className prop with true value with clean client render',
      'renders no className prop with true value with client render on top of good server markup',
      'renders no className prop with false value with server string render',
      'renders no className prop with false value with server stream render',
      'renders no className prop with false value with clean client render',
      'renders no className prop with false value with client render on top of good server markup',
      'renders no htmlFor prop with true value with server string render',
      'renders no htmlFor prop with true value with server stream render',
      'renders no htmlFor prop with true value with clean client render',
      'renders no htmlFor prop with true value with client render on top of good server markup',
      'renders no htmlFor prop with false value with server string render',
      'renders no htmlFor prop with false value with server stream render',
      'renders no htmlFor prop with false value with clean client render',
      'renders no htmlFor prop with false value with client render on top of good server markup',
      'renders no positive numeric property with zero value with server string render',
      'renders no positive numeric property with zero value with server stream render',
      'renders no positive numeric property with zero value with client render on top of good server markup',
      'renders no numeric prop with function value with clean client render',
      'renders no unknown events with server string render',
      'renders no unknown events with server stream render',
      'renders no unknown events with clean client render',
      'renders no unknown events with client render on top of good server markup',
      'renders htmlFor attribute on custom elements with server string render',
      'renders htmlFor attribute on custom elements with server stream render',
      'renders htmlFor attribute on custom elements with clean client render',
      'renders htmlFor attribute on custom elements with client render on top of good server markup',
      'renders unknown boolean `true` attributes as strings with server string render',
      'renders unknown boolean `true` attributes as strings with server stream render',
      'renders unknown boolean `true` attributes as strings with clean client render',
      'renders unknown boolean `true` attributes as strings with client render on top of good server markup',
      'renders unknown boolean `false` attributes as strings with server string render',
      'renders unknown boolean `false` attributes as strings with server stream render',
      'renders unknown boolean `false` attributes as strings with clean client render',
      'renders unknown boolean `false` attributes as strings with client render on top of good server markup',
      'renders new boolean `true` attributes with clean client render',
      'renders new boolean `""` attributes with server string render',
      'renders new boolean `""` attributes with server stream render',
      'renders new boolean `""` attributes with clean client render',
      'renders new boolean `""` attributes with client render on top of good server markup',
      'renders new boolean `false` attributes with clean client render',
    ],
    reason:
      'Vue server-renderer 与客户端 patch 的属性大小写、布尔/空值、命名空间、style 序列化顺序及水合回退不完全复刻 ReactDOMServer/DOMProperty 的 markup 快照。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationBasic-test.tsx',
    caseNames: [
      'renders an array with one child with server string render',
      'renders an array with one child with client render on top of good server markup',
      'renders an array with several children with server string render',
      'renders an array with several children with client render on top of good server markup',
      'renders a nested array with server string render',
      'renders a nested array with client render on top of good server markup',
      'renders an iterable with server string render',
      'renders an iterable with client render on top of good server markup',
      'renders emptyish values with clean client render',
      'renders emptyish values with client render on top of good server markup',
    ],
    reason:
      '基础文本/注释/空节点/文档片段的 SSR markup 与水合节点边界遵循 Vue server-renderer，不复刻 React 的文本节点包装与注释分隔策略。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationClassContextType-test.tsx',
    caseNames: [
      'renders class child with context with server string render',
      'renders class child with context with clean client render',
      'renders class child with context with client render on top of good server markup',
      'renders class child without context with server string render',
      'renders class child without context with client render on top of good server markup',
      'renders class child with wrong context with server string render',
      'renders class child with wrong context with client render on top of good server markup',
      'renders with context passed through to a grandchild with server string render',
      'renders with context passed through to a grandchild with clean client render',
      'renders with context passed through to a grandchild with client render on top of good server markup',
      'renders a child context overriding a parent context with server string render',
      'renders a child context overriding a parent context with clean client render',
      'renders a child context overriding a parent context with client render on top of good server markup',
      'renders multiple contexts with server string render',
      'renders multiple contexts with clean client render',
      'renders multiple contexts with client render on top of good server markup',
    ],
    reason:
      '旧类 contextType 读取与 SSR provider 传播遵循 Vue provide/inject 与类包装，不复刻 React class context 生命周期时序。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationElements-test.tsx',
    caseNames: [
      'renders a component returning text node between two text nodes with server string render',
      'renders a component returning text node between two text nodes with server stream render',
      'renders a component returning text node between two text nodes with client render on top of good server markup',
      'renders a tree with sibling host and text nodes with server string render',
      'renders a tree with sibling host and text nodes with server stream render',
      'renders a tree with sibling host and text nodes with clean client render',
      'renders a tree with sibling host and text nodes with client render on top of good server markup',
      'renders a null component children as empty with server string render',
      'renders a null component children as empty with clean client render',
      'renders a null component children as empty with client render on top of good server markup',
      'renders svg element with a tabIndex attribute with clean client render',
      'renders a div with dangerouslySetInnerHTML number with client render on top of good server markup',
      'renders a div with dangerouslySetInnerHTML boolean with client render on top of good server markup',
      'renders a div with dangerouslySetInnerHTML object with client render on top of good server markup',
      'renders a noscript with children with clean client render',
      'renders a noscript with children with client render on top of good server markup',
      'renders a newline-eating tag with content starting with \\n with server string render',
      'renders a newline-eating tag with content starting with \\n with server stream render',
      'renders a newline-eating tag with content starting with \\n with client render on top of good server markup',
      'throws when rendering factory components with clean client render',
      'throws when rendering factory components with client render on top of bad server markup',
      'renders a composite with multiple children with server string render',
      'renders a composite with multiple children with client render on top of good server markup',
      'renders an element with one text child with special characters with client render on top of good server markup',
      'renders an element with two text children with special characters with client render on top of good server markup',
      'renders a function returning null with client render on top of good server markup',
      'renders a class returning null with client render on top of good server markup',
      'renders a function returning undefined with client render on top of good server markup',
      'renders a class returning undefined with client render on top of good server markup',
      'throws when rendering a function returning an object with clean client render',
      'throws when rendering a function returning an object with client render on top of bad server markup',
      'throws when rendering a class returning an object with clean client render',
      'throws when rendering a class returning an object with client render on top of bad server markup',
      'throws when rendering top-level object with clean client render',
      'throws when rendering top-level object with client render on top of bad server markup',
      'throws when rendering object with server string render',
      'throws when rendering object with clean client render',
      'throws when rendering object with client render on top of bad server markup',
      'throws when rendering null with clean client render',
      'throws when rendering null with client render on top of bad server markup',
      'throws when rendering undefined with server string render',
      'throws when rendering undefined with clean client render',
      'throws when rendering undefined with client render on top of bad server markup',
    ],
    reason:
      'Vue server-renderer 的自闭合标签、属性转义、style 序列化和自定义元素输出与 ReactDOMServer 的字面 markup 存在差异。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationFragment-test.tsx',
    caseNames: [
      'renders a fragment with one child with server string render',
      'renders a fragment with one child with client render on top of good server markup',
      'renders a fragment with several children with server string render',
      'renders a fragment with several children with client render on top of good server markup',
      'renders a nested fragment with server string render',
      'renders a nested fragment with client render on top of good server markup',
      'renders an empty fragment with server string render',
      'renders an empty fragment with server stream render',
      'renders an empty fragment with clean client render',
      'renders an empty fragment with client render on top of good server markup',
    ],
    reason:
      'Vue Fragment/数组子节点的 SSR 注释锚点与 whitespace 输出不同于 React Fragment 序列化，水合节点匹配按 Vue 语义。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationHooks-test.tsx',
    caseNames: [
      'throws when rendering if used inside a class component with server string render',
      'throws when rendering if used inside a class component with clean client render',
      'throws when rendering if used inside a class component with client render on top of bad server markup',
      'throws when rendering after too many iterations with server string render',
      'throws when rendering after too many iterations with clean client render',
      'throws when rendering after too many iterations with client render on top of bad server markup',
      'renders using reducer passed at time of render, not time of dispatch with server string render',
      'renders using reducer passed at time of render, not time of dispatch with server stream render',
      'renders using reducer passed at time of render, not time of dispatch with clean client render',
      'renders using reducer passed at time of render, not time of dispatch with client render on top of good server markup',
      'throws when rendering if used inside a class component with server string render',
      'throws when rendering if used inside a class component with clean client render',
      'throws when rendering if used inside a class component with client render on top of bad server markup',
      'warns when calling useRef inside useReducer',
      'renders can use the same context multiple times in the same function with server string render',
      'renders can use the same context multiple times in the same function with clean client render',
      'renders can use the same context multiple times in the same function with client render on top of good server markup',
      'renders can read the same context multiple times in the same function with server string render',
      'renders can read the same context multiple times in the same function with clean client render',
      'renders can read the same context multiple times in the same function with client render on top of good server markup',
    ],
    reason:
      'SSR 下 effect/insertionEffect/useId/useSyncExternalStore 等 hook 标记与输出顺序遵循 Vue server-renderer，不复刻 React Fizz hook 序列化。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationModes-test.tsx',
    caseNames: [
      'renders a strict mode with several children with server string render',
      'renders a strict mode with several children with client render on top of good server markup',
      'renders a nested strict mode with server string render',
      'renders a nested strict mode with client render on top of good server markup',
      'renders an empty strict mode with server string render',
      'renders an empty strict mode with clean client render',
      'renders an empty strict mode with client render on top of good server markup',
    ],
    reason:
      'StrictMode/Profiler/旧根等模式标记的 SSR 输出遵循 Vue 渲染流程，不复刻 React 模式标记注释和开发诊断。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationNewContext-test.tsx',
    caseNames: [
      'renders class child with context with server string render',
      'renders class child with context with clean client render',
      'renders class child with context with client render on top of good server markup',
      'renders stateless child with context with server string render',
      'renders stateless child with context with clean client render',
      'renders stateless child with context with client render on top of good server markup',
      'renders with context passed through to a grandchild with server string render',
      'renders with context passed through to a grandchild with clean client render',
      'renders with context passed through to a grandchild with client render on top of good server markup',
      'renders a child context overriding a parent context with server string render',
      'renders a child context overriding a parent context with clean client render',
      'renders a child context overriding a parent context with client render on top of good server markup',
      'renders readContext() in different components with server string render',
      'renders readContext() in different components with clean client render',
      'renders readContext() in different components with client render on top of good server markup',
      'renders multiple contexts with server string render',
      'renders multiple contexts with clean client render',
      'renders multiple contexts with client render on top of good server markup',
    ],
    reason:
      '新版 Context 的 SSR provider 输出与客户端水合按 Vue provide/inject 实现，不复刻 React Context 的注释/属性标记细节。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationObject-test.tsx',
    caseNames: [
      'renders an object with empty data with server string render',
      'renders an object with empty data with server stream render',
      'renders an object with empty data with clean client render',
      'renders an object with empty data with client render on top of good server markup',
    ],
    reason:
      '普通对象 children 的错误在 Vue 异常处理链中被捕获/异步报告，不从 SSR/客户端渲染以 React 方式抛出。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationSelect-test.tsx',
    caseNames: [
      'renders a select with a value and an onChange with clean client render',
      'renders a select with a value and readOnly with clean client render',
      'renders a select with a multiple values and an onChange with clean client render',
      'renders a select with a multiple values and readOnly with clean client render',
      'renders a select with a value and no onChange/readOnly with clean client render',
      'renders a select with a defaultValue with clean client render',
      'renders a select value overriding defaultValue with clean client render',
      'renders a select with options that use dangerouslySetInnerHTML with clean client render',
      'throws when rendering a select with option that uses dangerouslySetInnerHTML and 0 as child with server string render',
      'throws when rendering a select with option that uses dangerouslySetInnerHTML and 0 as child with clean client render',
      'throws when rendering a select with option that uses dangerouslySetInnerHTML and 0 as child with client render on top of bad server markup',
      'throws when rendering a select with option that uses dangerouslySetInnerHTML and empty string as child with server string render',
      'throws when rendering a select with option that uses dangerouslySetInnerHTML and empty string as child with clean client render',
      'throws when rendering a select with option that uses dangerouslySetInnerHTML and empty string as child with client render on top of bad server markup',
      'renders a select value overriding defaultValue no matter the prop order with clean client render',
    ],
    reason:
      'select/option 的 SSR selected 属性与客户端水合恢复遵循 Vue server-renderer 和原生 selected 行为，不复刻 ReactDOMSelect 的 markup 快照。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationTextarea-test.tsx',
    caseNames: [
      'renders a textarea with a value and an onChange with clean client render',
      'renders a textarea with a value and an onChange with client render on top of good server markup',
      'renders a textarea with a bigint value and an onChange with clean client render',
      'renders a textarea with a bigint value and an onChange with client render on top of good server markup',
      'renders a textarea with a value and readOnly with clean client render',
      'renders a textarea with a value and readOnly with client render on top of good server markup',
      'renders a textarea with a value and no onChange/readOnly with clean client render',
      'renders a textarea with a value and no onChange/readOnly with client render on top of good server markup',
      'renders a textarea with a defaultValue with client render on top of good server markup',
      'renders a textarea value overriding defaultValue with clean client render',
      'renders a textarea value overriding defaultValue with client render on top of good server markup',
      'renders a textarea value overriding defaultValue no matter the prop order with clean client render',
      'renders a textarea value overriding defaultValue no matter the prop order with client render on top of good server markup',
    ],
    reason:
      'textarea value/defaultValue 的 SSR 文本转义与水合更新遵循 Vue server-renderer，不复刻 ReactDOMTextarea 的受控值序列化。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationUntrustedURL-test.tsx',
    caseNames: [
      'renders a javascript protocol href with server string render',
      'renders a javascript protocol href with server stream render',
      'renders a javascript protocol href with clean client render',
      'renders a javascript protocol href with client render on top of good server markup',
      'renders sanitizes on various tags with server string render',
      'renders sanitizes on various tags with server stream render',
      'renders sanitizes on various tags with clean client render',
      'renders sanitizes on various tags with client render on top of good server markup',
      'renders a javascript protocol with leading spaces with server string render',
      'renders a javascript protocol with leading spaces with server stream render',
      'renders a javascript protocol with leading spaces with clean client render',
      'renders a javascript protocol with leading spaces with client render on top of good server markup',
      'renders a javascript protocol with intermediate new lines and mixed casing with server string render',
      'renders a javascript protocol with intermediate new lines and mixed casing with server stream render',
      'renders a javascript protocol with intermediate new lines and mixed casing with clean client render',
      'renders a javascript protocol with intermediate new lines and mixed casing with client render on top of good server markup',
      'renders a javascript protocol area href with server string render',
      'renders a javascript protocol area href with server stream render',
      'renders a javascript protocol area href with clean client render',
      'renders a javascript protocol area href with client render on top of good server markup',
      'renders a javascript protocol form action with server string render',
      'renders a javascript protocol form action with server stream render',
      'renders a javascript protocol form action with clean client render',
      'renders a javascript protocol form action with client render on top of good server markup',
      'renders a javascript protocol input formAction with server string render',
      'renders a javascript protocol input formAction with server stream render',
      'renders a javascript protocol input formAction with clean client render',
      'renders a javascript protocol input formAction with client render on top of good server markup',
      'renders a javascript protocol button formAction with server string render',
      'renders a javascript protocol button formAction with server stream render',
      'renders a javascript protocol button formAction with clean client render',
      'renders a javascript protocol button formAction with client render on top of good server markup',
      'renders a javascript protocol iframe src with server string render',
      'renders a javascript protocol iframe src with server stream render',
      'renders a javascript protocol iframe src with clean client render',
      'renders a javascript protocol iframe src with client render on top of good server markup',
      'renders a javascript protocol frame src with server string render',
      'renders a javascript protocol frame src with server stream render',
      'renders a javascript protocol in an SVG link with server string render',
      'renders a javascript protocol in an SVG link with server stream render',
      'renders a javascript protocol in an SVG link with clean client render',
      'renders a javascript protocol in an SVG link with client render on top of good server markup',
      'renders a javascript protocol in an SVG link with a namespace with server string render',
      'renders a javascript protocol in an SVG link with a namespace with server stream render',
      'renders a javascript protocol in an SVG link with a namespace with clean client render',
      'renders a javascript protocol in an SVG link with a namespace with client render on top of good server markup',
      'rejects a javascript protocol href if it is added during an update',
      'renders only the first invocation of toString with server string render',
      'renders only the first invocation of toString with server stream render',
      'renders only the first invocation of toString with clean client render',
      'renders only the first invocation of toString with client render on top of good server markup',
      'rejects a javascript protocol href if it is added during an update twice',
    ],
    reason:
      'javascript:/data: 等 URL 过滤发生时机与 SSR 输出字符串遵循 Vue DOM patch/server-renderer，不复刻 React 的 URL 告警与转义字面。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMServerIntegrationUserInteraction-test.tsx',
    caseNames: [
      'renders a controlled text input with client render on top of good server markup',
      'renders a controlled textarea with client render on top of good server markup',
      'should not blow away user-entered text on successful reconnect to a controlled input',
      'should not blow away user-interaction on successful reconnect to a controlled range input',
      'should not blow away user-entered text on successful reconnect to a controlled textarea',
      'should not blow away user-entered text cascading hydration to a controlled input',
      'should not blow away user-interaction cascading hydration to a controlled range input',
      'should not blow away user-entered text cascading hydration to a controlled checkbox',
      'should not blow away user-entered text cascading hydration to a controlled textarea',
      'should not blow away user-selected value cascading hydration to an controlled select',
    ],
    reason:
      'SSR 静态 markup 后的交互激活（事件绑定、受控输入聚焦/选中）按 Vue 客户端水合流程，不复刻 React 事件重放与交互时序。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMTextarea-test.tsx',
    caseNames: [
      'should allow setting `defaultValue`',
      'should not render value as an attribute',
      'will not initially assign an empty value (covers case where firefox throws a validation error when required attribute is set)',
      'should throw when value is set to a Temporal-like object',
      'should take updates to `defaultValue` for uncontrolled textarea',
      'should take updates to children in lieu of `defaultValue` for uncontrolled textarea',
      'should properly control a value of number `0`',
      'should treat children like `defaultValue`',
      'should keep value when switching to uncontrolled element if not changed',
      'should keep value when switching to uncontrolled element if changed',
      'should allow booleans as children',
      'should allow objects as children',
      'should throw with multiple or invalid children',
      'treats initial Symbol value as an empty string',
      'treats initial Symbol children as an empty string',
      'treats updated Symbol value as an empty string',
      'treats initial function value as an empty string',
      'treats updated function value as an empty string',
      'treats initial function defaultValue as an empty string',
      'treats updated function defaultValue as an empty string',
    ],
    reason:
      'textarea 受控值/默认值跟踪、换行规范化与告警依赖 ReactDOM 输入系统；Vue 使用原生 textarea 更新路径。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactLegacyCompositeComponent-test.tsx',
    caseNames: [
      'should pass context to children when not owner',
      'should trigger componentWillReceiveProps for context changes',
      'should update refs if shouldComponentUpdate gives false in legacy mode',
    ],
    reason:
      '旧式 Composite 组件、mixin 检测、解挂与错误重放依赖 Fiber legacy 语义，Vue 类组件包装不同。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactLegacyUpdates-test.tsx',
    caseNames: [
      'should batch state and props together',
      'should not reconcile children passed via props',
      'should queue mount-ready handlers across different roots',
      'should flush updates in the correct order',
      'should flush updates in the correct order across roots',
      'should queue nested updates',
      'should queue updates from during mount',
      'throws in setState if the update callback is not a function',
      'throws in forceUpdate if the update callback is not a function',
      'handles reentrant mounting in synchronous mode',
      'in legacy mode, updates in componentWillUpdate and componentDidUpdate should both flush in the immediately subsequent commit',
      'in legacy mode, updates in componentWillUpdate and componentDidUpdate (on a sibling) should both flush in the immediately subsequent commit',
      'resets the update counter for unrelated updates',
      'does not fall into an infinite update loop',
    ],
    reason:
      '旧版根 setState 批处理、回调与 forceUpdate 顺序遵循 Vue 队列，不是 Fiber legacy 同步/lane 调度。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactMultiChildReconcile-test.tsx',
    caseNames: [
      'should reverse the order of two children',
      'should reverse the order of more than two children',
      'should cycle order correctly',
      'should cycle order correctly in the other direction',
      'should remove nulled out children and reorder remaining',
      'should prepend children to the beginning',
      'should prepend multiple children to the beginning',
      'should insert one new child in the middle',
      'should insert multiple new truthy children in the middle',
      'should insert non-empty children in middle where nulls were',
    ],
    reason:
      '多子节点 key 重排与插入/删除顺序由 Vue patchKeyedChildren 决定，不复刻 Fiber 子节点调和顺序。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactTestUtilsActUnmockedScheduler-test.tsx',
    caseNames: [
      "should keep flushing effects until they're done",
      'should flush effects only on exiting the outermost act',
    ],
    reason:
      'act 在未 mock Scheduler 时的微任务刷新和警告时序与 Vuact 简化 act 实现不同。',
  },

  {
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactIsomorphicAct-test.tsx',
    caseNames: [
      'behavior in production',
      'bypasses queueMicrotask',
      'in legacy mode, updates are batched',
      'in legacy mode, in an async scope, updates are batched until the first `await`',
      'in legacy mode, in an async scope, updates are batched until the first `await` (regression test: batchedUpdates)',
      'unwraps promises by yielding to microtasks (async act scope)',
      'unwraps promises by yielding to microtasks (non-async act scope)',
      'warns if a promise is used in a non-awaited `act` scope',
      'does not warn when suspending via legacy `throw` API  in non-awaited `act` scope',
    ],
    reason:
      '服务端/同构 act 的错误传播与微任务刷新由 Vuact 简化 act 实现处理，不模拟 React 测试调度器。',
  },
  {
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/StrictEffectsMode-test.tsx',
    caseNames: [
      'double invoking for effects works properly',
      'multiple effects are double invoked in the right order (all mounted, all unmounted, all remounted)',
      'multiple layout effects are double invoked in the right order (all mounted, all unmounted, all remounted)',
      'useEffect and useLayoutEffect is called twice when there is no unmount',
      'double invoking works for class components',
      'invokes componentWillUnmount for class components without componentDidMount',
      'classes and functions are double invoked together correctly',
      'classes without componentDidMount and functions are double invoked together correctly',
      'should double invoke effects after a re-suspend',
    ],
    reason:
      'StrictMode 双调用 effect、replay 与 Scheduler 日志依赖 Fiber 开发模式语义，Vue 无等价 StrictMode 树遍历。',
  },
  {
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactActWarnings-test.tsx',
    caseNames: [
      'warns if Suspense retry is not wrapped',
      'warns if Suspense ping is not wrapped',
    ],
    reason:
      'Suspense retry/ping 的告警断言依赖 Fiber 调度和 Suspense 重试时序，Vue Suspense 异步解析流程不产生同名 act 告警。',
  },

  {
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactDefaultTransitionIndicator-test.tsx',
    caseNames: [
      'triggers the default indicator while a transition is on-going',
      'does not trigger the default indicator if there is a sync mutation',
      'does not trigger the default indicator if there is an optimistic update',
      'does not trigger the default indicator if there is an isPending update',
      'triggers the default indicator while an async transition is ongoing',
      'triggers the default indicator while an async transition is ongoing (isomorphic)',
      'should not trigger for useDeferredValue (transition)',
    ],
    reason:
      '默认 transition indicator 的 start/stop 日志依赖 Fiber transition lane 与调度时序；Vue 侧没有等价的 transition 计数生命周期。',
  },

  {
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactIncremental-test.tsx',
    caseNames: [
      'should render a simple component, in steps if needed',
      'updates a previous render',
      'can cancel partially rendered work and restart',
      'should call callbacks even if updates are aborted',
      'can deprioritize unfinished work and resume it later',
      'can deprioritize a tree from without dropping work',
      'can resume work in a subtree even when a parent bails out',
      'can resume work in a bailed subtree within one pass',
      'can resume mounting a class component',
      'reuses the same instance when resuming a class instance',
      'can reuse work done after being preempted',
      'can reuse work that began but did not complete, after being preempted',
      'can reuse work if shouldComponentUpdate is false, after being preempted',
      'can call sCU while resuming a partly mounted component',
      'gets new props when setting state on a partly updated component',
      'calls componentWillMount twice if the initial render is aborted',
      'uses state set in componentWillMount even if initial render was aborted',
      'calls componentWill* twice if an update render is aborted',
      'does not call componentWillReceiveProps for state-only updates',
      'skips will/DidUpdate when bailing unless an update was already in progress',
      'can nest batchedUpdates',
      'merges and masks context',
      'does not leak own context into context provider',
      'provides context when reusing work',
      'reads context when setState is above the provider',
      'should reuse memoized work if pointers are updated before calling lifecycles',
      'should not update descendants with new context values if shouldComponentUpdate returns false',
      'should update descendants with new context values if setState() is called in the middle of the tree',
      'does not interrupt for update at same priority',
      'does not interrupt for update at lower priority',
      'does interrupt for update at higher priority',
    ],
    reason:
      '增量渲染的分片恢复、yield/中断与 legacy context 传播顺序依赖 Fiber work loop 和 lane 模型；Vue 递归渲染不会重放已中止的子树。',
  },

  {
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactIncrementalErrorReplay-test.tsx',
    caseNames: ['should fail gracefully on error in the host environment'],
    reason:
      'Fiber 在 host config 抛错时会重放/重试渲染路径，Vue 宿主错误处理不会按 Fiber 方式回放。',
  },

  {
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactIncrementalScheduling-test.tsx',
    caseNames: [
      'schedules and flushes deferred work',
      'searches for work on other roots once the current root completes',
      'works on deferred roots in the order they were scheduled',
      'schedules sync updates when inside componentDidMount/Update',
      'can opt-in to async scheduling inside componentDidMount/Update',
      'performs Task work even after time runs out',
    ],
    reason:
      'deferred work 调度、跨 root 搜索工作与 yield 日志依赖 Fiber/Scheduler 模型，Vue 调度器采用微任务队列。',
  },

  {
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactIncrementalSideEffects-test.tsx',
    caseNames: [
      'can delete a child when it unmounts inside a portal',
      'can delete a child when it unmounts with a portal',
      'does not update child nodes if a flush is aborted',
      'preserves a previously rendered node when deprioritized',
      'can reuse side-effects after being preempted',
      'can reuse side-effects after being preempted, if shouldComponentUpdate is false',
      'can update a completed tree before it has a chance to commit',
      'updates a child even though the old props is empty',
      'can defer side-effects and resume them later on',
      'can defer side-effects and reuse them later - complex',
      'deprioritizes setStates that happens within a deprioritized tree',
      'invokes ref callbacks after insertion/update/unmount',
    ],
    reason:
      'Fiber 的删除/复用/抢占副作用标记与 noop renderer JSX 树快照不同；Vue patch 由响应式队列递归执行宿主更新。',
  },

  {
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactIncrementalUpdates-test.tsx',
    caseNames: [
      'applies updates in order of priority',
      'only drops updates with equal or lesser priority when replaceState is called',
      'can abort an update, schedule additional updates, and resume',
      'can abort an update, schedule a replaceState, and resume',
      'passes accumulation of previous updates to replaceState updater function',
      'does not call callbacks that are scheduled by another callback until a later commit',
      'gives setState during reconciliation the same priority as whatever level is currently reconciling',
      'updates triggered from inside a class setState updater',
      'regression: does not expire soon due to layout effects in the last batch',
      'regression: does not expire soon due to previous flushSync',
      'regression: does not expire soon due to previous expired work',
      'when rebasing, does not exclude updates that were already committed, regardless of priority',
      'when rebasing, does not exclude updates that were already committed, regardless of priority (classes)',
    ],
    reason:
      '更新优先级、replaceState 累积以及 Scheduler 时间推进断言依赖 Fiber lane/update queue，Vue 响应式更新按队列合并。',
  },

  {
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactSchedulerIntegration-test.tsx',
    caseNames: [
      'passive effects are called before Normal-pri scheduled in layout effects',
      'requests a paint after committing',
      'idle updates are not blocked by offscreen work',
      'mock Scheduler module to check if `shouldYield` is called',
    ],
    reason:
      'Scheduler mock 的 paint/yield/idle/effect 调度日志依赖 Fiber 调度协议，Vue 使用自己的 microtask 与 post-flush 队列。',
  },

  {
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactSuspenseCallback-test.tsx',
    caseNames: [
      '2 then 1 then 0 suspense callback',
      'competing suspense promises',
    ],
    reason:
      'Suspense callback 的 promise 集合去重/节流依赖 Fiber Suspense 重试机制，Vue 侧 promise 集合生命周期不同。',
  },

  {
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactSuspenseList-test.tsx',
    caseNames: [
      'behaves as revealOrder=forwards by default',
      'shows content independently with revealOrder="independent"',
      'shows content independently in legacy mode regardless of option',
      'displays all "together"',
      'displays all "together" even when nested as siblings',
      'displays all "together" in nested SuspenseLists',
      'displays all "together" in nested SuspenseLists where the inner is "independent"',
      'displays all "together" during an update',
      'avoided boundaries can be coordinate with SuspenseList',
      'boundaries without fallbacks can be coordinate with SuspenseList',
      'displays each items in "forwards" order',
      'displays each items in "backwards" order',
      'displays each items in "backwards" order (legacy)',
      'displays added row at the top "together" and the bottom in "forwards" order',
      'displays added row at the top "together" and the bottom in "backwards" order',
      'switches to rendering fallbacks if the tail takes long CPU time',
      'only shows one loading state at a time for "collapsed" tail insertions',
      'behaves as tail=hidden if no tail option is specified',
      'renders one "collapsed" fallback even if CPU time elapsed',
      'adding to the middle does not collapse insertions (forwards)',
      'adding to the middle does not collapse insertions (backwards)',
      'adding to the middle of committed tail does not collapse insertions',
      'only shows no initial loading state "hidden" tail insertions',
      'reveals "hidden" rows one by one without suspense boundaries',
      'preserves already mounted rows when a new hidden on is inserted in the tail',
      'reveals "collapsed" rows one by one after the first without boundaries',
      'eventually resolves a nested forwards suspense list',
      'eventually resolves a nested forwards suspense list with a hidden tail',
      'eventually resolves two nested forwards suspense lists with a hidden tail',
      'is able to re-suspend the last rows during an update with hidden',
      'is able to interrupt a partially rendered tree and continue later',
      'can resume class components when revealed together',
      'should be able to progressively show CPU expensive rows with two pass rendering',
      'should be able to progressively show rows with two pass rendering and visible',
      'counts the actual duration when profiling a SuspenseList',
      'propagates despite a memo bailout',
      'regression test: SuspenseList should never force boundaries deeper than a single level into fallback mode',
      'can display async iterable in "forwards" order',
    ],
    reason:
      'SuspenseList 的 revealOrder、tail 折叠与两阶段渐进渲染依赖 Fiber SuspenseList 状态机；Vuact 仅保留基础占位兼容，不模拟列表调度。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMFizzServer-test.tsx',
    caseNames: [
      'can opt a component into browser-only rendering',
      'can opt a component into browser-only rendering after streaming the fallback',
      'supports omitted and direct string browser reasons',
      'supports any value returned by a browser reason initializer',
      'initializes a shared browser reason at each use site',
      'uses a fallback if a browser reason initializer throws',
      'errors if browser-only content is rendered outside Suspense',
      'can abort all pending boundaries into browser-only rendering',
      'errors if aborted with browser() before the shell completes',
      'reports nested browser bailouts if aborting fatals the shell',
      'uses a fallback if a browser reason initializer throws during abort',
      'reports the browser value if it is thrown instead of passed to use',
      'does not reserve the "" user error digest for browser rendering',
      'does not reserve the "BROWSER" user error digest for browser rendering',
      'should asynchronously load a lazy component',
      '#23331: does not warn about hydration mismatches if something suspended in an earlier sibling',
      'should support nonce for bootstrap and runtime scripts',
      'should not automatically add nonce to rendered scripts',
      'should client render a boundary if a lazy component rejects',
      'should have special stacks if Suspense fallback',
      'should asynchronously load a lazy element',
      'should client render a boundary if a lazy element rejects',
      'Errors in boundaries should be sent to the client and reported on client render - Error before flushing',
      'Errors in boundaries should be sent to the client and reported on client render - Error after flushing',
      'should asynchronously load the suspense boundary',
      'waits for pending content to come in from the server and then hydrates it',
      'handles an error on the client if the server ends up erroring',
      'shows inserted items before pending in a SuspenseList as fallbacks while hydrating',
      'client renders a boundary if it does not resolve before aborting',
      'should allow for two containers to be written to the same document',
      'can resolve async content in esoteric parents',
      'can resolve async content in table parents',
      'can stream into an SVG container',
      'should include a component stack across suspended boundaries',
      'should can suspend in a class component with legacy context',
      'should resume the context from where it left off',
      'should recover the outer context when an error happens inside a provider',
      'client renders a boundary if it errors before finishing the fallback',
      'should be able to abort the fallback if the main content finishes first',
      'calls getServerSnapshot instead of getSnapshot',
      'calls getServerSnapshot instead of getSnapshot (with selector and isEqual)',
      'errors during hydration in the shell force a client render at the root, and during the client render it recovers',
      'can hydrate uSES in StrictMode with different client and server snapshot (sync)',
      'can hydrate uSES in StrictMode with different client and server snapshot (concurrent)',
      'errors during hydration force a client render at the nearest Suspense boundary, and during the client render it recovers',
      'errors during hydration force a client render at the nearest Suspense boundary, and during the client render it fails again',
      'does not recreate the fallback if server errors and hydration suspends',
      'does not recreate the fallback if server errors and hydration suspends and root receives a transition',
      'recreates the fallback if server errors and hydration suspends but client receives new props',
      'errors during hydration force a client render at the nearest Suspense boundary, and during the client render it recovers, then a deeper child suspends',
      'logs regular (non-hydration) errors when the UI recovers',
      'logs multiple hydration errors in the same render',
      'supports iterable',
      'supports async generator component',
      'supports async iterable children',
      'supports bigint',
      'Supports custom abort reasons with a string',
      'Supports custom abort reasons with an Error',
      'uses a rejection reason from a lazy component before the abort finishes',
      'warns in dev if you access digest from errorInfo in onRecoverableError',
      'takes an importMap option which emits an "importmap" script in the head',
      'applies the nonce option to the importmap script',
      'can render custom elements with children on ther server',
      'does not try to write to the stream after it has been closed',
      'provides headers after initial work if onHeaders option used',
      'omits images from preload headers if they contain srcset and sizes',
      'preserves referrerPolicy for image preload headers',
      'emits nothing for headers if you pipe before work begins',
      'stops accumulating new headers once the maxHeadersLength limit is satisifed',
      'logs an error if onHeaders throws but continues the render',
      'accounts for the length of the interstitial between links when computing the headers length',
      'escapes such that attributes cannot be masked',
      'accepts an integrity property for bootstrapScripts and bootstrapModules',
      'accepts a crossOrigin property for bootstrapScripts and bootstrapModules',
      'the "S" in "</?[Ss]cript" strings are replaced with unicode escaped lowercase s or S depending on case, preserving case sensitivity of nearby characters',
      'escapes </[sS]cirpt> in inline scripts',
      'supports option to load runtime as an external script',
      'does not send script tags for SSR instructions when using the external runtime',
      'does (unfortunately) send the external runtime for static pages',
      '#24384: Suspending should halt hydration warnings and not emit any if hydration completes successfully after unsuspending',
      '#24384: Suspending should halt hydration warnings but still emit hydration warnings after unsuspending if mismatches are genuine',
      'only warns once on hydration mismatch while within a suspense boundary',
      'supresses hydration warnings when an error occurs within a Suspense boundary',
      'does not log for errors after the first hydration error',
      'does not log for errors after a preceding fiber suspends',
      '(outdated behavior) suspending after erroring will cause errors previously queued to be silenced until the boundary resolves',
      '#24578 Hydration errors caused by a suspending component should not become recoverable when nested in an ancestor Suspense that is showing primary content',
      'hydration warnings for mismatched text with multiple text nodes caused by suspending should be suppressed',
      'can emit the preamble even if the head renders asynchronously',
      'holds back body and html closing tags (the postamble) until all pending tasks are completed',
      'only includes separators between adjacent text nodes',
      'does not insert text separators even when adjacent text is in a delayed segment',
      'works with multiple adjacent segments',
      'works when some segments are flushed and others are patched',
      'does not prepend a text separators if the segment follows a non-Text Node',
      'does not prepend a text separators if the segments first emission is a non-Text Node',
      'should not insert separators for text inside Suspense boundaries even if they would otherwise be considered text-embedded',
      '(only) includes extraneous text separators in segments that complete before flushing, followed by nothing or a non-Text node',
      'should accept a single string child',
      'should accept a single number child',
      'should accept a single bigint child',
      'should accept children array of length 1 containing a string',
      'should warn in dev when given an array of length 2 or more',
      'should warn in dev if you pass a React Component as a child to <title>',
      'should warn in dev if you pass an object that does not implement toString as a child to <title>',
      'basic use(promise)',
      'basic use(context)',
      'use(promise) in multiple components',
      'using a rejected promise will throw',
      'promise as node',
      'recursive Usable as node',
      'should correctly handle different promises in React.use() across lazy components',
      'useActionState hydrates without a mismatch',
      "useActionState hydrates without a mismatch if there's a render phase update",
      'can server render a component with useEffectEvent',
      'does not guarantee useEffectEvent return values during server rendering are distinct',
      'a transition that flows into a dehydrated boundary should not suspend if the boundary is showing a fallback',
      'can resume a prerender that was aborted',
      'can abort synchronously during render',
      'reports an in-flight root task after another root task fatals while aborting',
      'reports an in-flight browser bailout after another root task fatals while aborting',
      'reports a root task before rendering a suspended child returned after aborting',
      'reports a root task that suspends directly after aborting during render',
      'can abort during render in a lazy initializer for a component',
      'can abort during render in a lazy initializer for an element',
      'can abort during a synchronous thenable resolution',
      'can support throwing after aborting during a render',
      'can get the component owner stacks during rendering in dev',
      'can get the component owner stacks for onError in dev',
      'can recover from very deep trees to avoid stack overflow',
      'can recover from very deep trees during resume to avoid stack overflow',
      'client renders incomplete Suspense boundaries when the document is no longer loading when hydration begins',
      'client renders incomplete Suspense boundaries when the document stops loading during hydration',
      'can suspend inside the <head /> tag',
      'can render Suspense before, after, and around <html>',
      'can render Suspense before, after, and around <body>',
      'can render Suspense before, after, and around <head>',
      'will render fallback Document when erroring a boundary above the body and recover on the client',
      'will hoist resources and hositables from a primary tree into the <head> of a client rendered fallback',
      'will attempt to render the preamble inline to allow rendering before a later abort in the same task',
      'Will wait to flush Document chunks until all boundaries which might contain a preamble are errored or resolved',
      'Can render a fallback <head> alongside a non-fallback body',
      'Can render a fallback <body> alongside a non-fallback head',
      'Can render a <head> outside of a containing <html>',
      'can render preamble tags in deeply nested indirect component trees',
      'will flush the preamble as soon as a complete preamble is available',
      'will clean up the head when a hydration mismatch causes a boundary to recover on the client',
      'can render styles with nonce',
      "shouldn't render styles with mismatched nonce",
      "should render styles without nonce when render call doesn't receive nonce",
      'should render styles without nonce when render call receives a string nonce dedicated to scripts',
      'should allow for different script and style nonces',
      'should not error when discarding deeply nested Suspense boundaries in a parent fallback partially complete before the parent boundary resolves',
      'should not error when discarding deeply nested Suspense boundaries in a parent fallback partially complete before the parent boundary resolves with empty segments',
      'should be able to Suspend after aborting in the same component without hanging the render',
      'not error when a suspended fallback segment directly inside another Suspense is abandoned',
      'outlines deferred Suspense boundaries',
      'outlines boundaries based on UTF-8 byte size, not code unit count',
      'useId is consistent for siblings when component suspends with nested lazy',
    ],
    reason:
      'Fizz 流式 SSR、脚本转义和 hydration 恢复用例依赖 React Fizz shell/streaming 内部重试与 DOM 水合细节；Vuact 仅覆盖基础服务端输出与错误路径。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMFizzShellHydration-test.tsx',
    caseNames: [
      'suspending in the shell during hydration',
      'updating the root while the shell is suspended forces a client render',
      'recovers from a large component stack during SSR',
      'client renders when an error is thrown in an error boundary',
      'client renders when a client error is thrown in an error boundary',
      'client renders when a hydration pass error is thrown in an error boundary',
      'handles suspending while recovering from a hydration error (in the shell, no Suspense boundary)',
      'does not corrupt hooks during hydration when conditional use suspends after a cascading update (#33580)',
      'preserves hooks when suspension happens before the first tracked hook',
    ],
    reason:
      'shell hydration 失败后的 client render/retry 时序依赖 React 水合调度与 error boundary 重放；Vue 客户端渲染路径不同。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactDOMSuspensePlaceholder-test.tsx',
    caseNames: [
      'hides and unhides timed out DOM elements in legacy roots',
      'hides and unhides timed out text nodes',
      'in legacy roots, re-hides children if their display is updated but the boundary is still showing the fallback',
    ],
    reason:
      '旧版 Suspense placeholder 的 fallback 展示/隐藏时序依赖 Fiber legacy 模式占位状态；Vuact 占位语义不同。',
  },
  {
    local:
      'packages/vuact-dom/src/__tests__/react-dom-19/ReactEventIndependence-test.tsx',
    caseNames: ['does not when event fired on unmounted tree'],
    reason:
      '事件独立性依赖 React 合成事件优先级与 root 调度；Vue 使用自身 DOM 事件绑定，仅覆盖基础事件路径。',
  },
  {
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactConfigurableErrorLogging-test.tsx',
    caseNames: [
      'should log errors that occur during the begin phase',
      'should log errors that occur during the commit phase',
      'should ignore errors thrown in log method to prevent cycle',
    ],
    reason: '可配置错误日志的节流/聚合依赖 React 内部错误日志生命周期。',
  },
  {
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactFlushSync-test.tsx',
    caseNames: [
      'changes priority of updates in useEffect',
      'supports nested flushSync with startTransition',
      'does not flush passive effects synchronously after render in legacy mode',
      'flushes pending passive effects before scope is called in legacy mode',
      'does not flush pending passive effects',
      'completely exhausts synchronous work queue even if something throws',
    ],
    reason:
      'flushSync 的同步 lane 与 passive effects 刷新顺序基于 Fiber 调度；Vuact 渲染器同步调度行为不同。',
  },
  {
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactSuspenseEffectsSemanticsDOM-test.tsx',
    caseNames: [
      'does not destroy ref cleanup twice when hidden child is removed',
      'does not call componentWillUnmount twice when hidden child is removed',
      'does not destroy layout effects twice when parent suspense is removed',
      'does not destroy ref cleanup twice when parent suspense is removed',
      'does not call componentWillUnmount twice when parent suspense is removed',
      'regression: unmount hidden tree, in legacy mode',
      'does not call cleanup effects twice after a bailout',
    ],
    reason:
      'Suspense 子树 effect commit/uncommit 顺序依赖 Fiber Suspense 删除与重试语义。',
  },
  {
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ReactSuspenseWithNoopRenderer-test.tsx',
    caseNames: [
      "does not restart if there's a ping during initial render",
      'suspends rendering and continues later',
      'suspends siblings and later recovers each independently',
      'when something suspends, unwinds immediately without rendering siblings',
      'retries on error',
      'retries on error after falling back to a placeholder',
      'can update at a higher priority while in a suspended state',
      'keeps working on lower priority work after being pinged',
      'tries rendering a lower priority pending update even if a higher priority one suspends',
      'tries each subsequent level after suspending',
      'switches to an inner fallback after suspending for a while',
      'renders an Suspense boundary synchronously',
      'suspending inside an expired expiration boundary will bubble to the next one',
      'resolves successfully even if fallback render is pending',
      'in legacy mode, errors when an update suspends without a Suspense boundary during a sync update',
      'a Suspense component correctly handles more than one suspended child',
      'can resume rendering earlier than a timeout',
      'starts working on an update even if its priority falls between two suspended levels',
      'a suspended update that expires',
      'times out immediately',
      'times out immediately when Suspense is in legacy mode',
      'does not re-render siblings in loose mode',
      'suspends inside constructor',
      'does not infinite loop if fallback contains lifecycle method',
      'hides/unhides suspended children before layout effects fire (mutation)',
      'handles errors in the return path of a component that suspends',
      'does not call lifecycles of a suspended component',
      'does not call lifecycles of a suspended component (hooks)',
      'does not suspends if a fallback has been shown for a long time',
      'throttles content from appearing if a fallback was shown recently',
      'throttles content from appearing if a fallback was filled in recently',
      'does not warn about wrong Suspense priority if no new fallbacks are shown',
      'normal priority updates suspending do not warn for class components',
      'normal priority updates suspending do not warn for functional components',
      'shows the parent fallback if the inner fallback should be avoided',
      'does not show the parent fallback if the inner fallback is not defined',
      'favors showing the inner fallback for nested top level avoided fallback',
      'keeps showing an avoided parent fallback if it is already showing',
      'keeps showing an undefined fallback if it is already showing',
      'top level render',
      'hooks',
      'classes',
      'do not show placeholder when updating an avoided boundary with startTransition',
      'do not show placeholder when mounting an avoided boundary with startTransition',
      'regression test: resets current "debug phase" after suspending',
      'should not render hidden content while suspended on higher pri',
      'should be able to unblock higher pri content before suspended hidden',
      'multiple updates originating inside a Suspense boundary at different priority levels are not dropped',
      'fallback component can update itself even after a high pri update to the primary tree suspends',
      'regression: primary fragment fiber is not always part of setState return path',
      'regression: primary fragment fiber is not always part of setState return path (another case)',
      'after showing fallback, should not flip back to primary content until the update that suspended finishes',
      'a high pri update can unhide a boundary that suspended at a different level',
      'regression: ping at high priority causes update to be dropped',
      'does not get stuck in pending state with render phase updates',
      'retries have lower priority than normal updates',
      'should fire effect clean-up when deleting suspended tree',
      'should fire effect clean-up when deleting suspended tree (legacy)',
      'regression test: pinging synchronously within the render phase does not unwind the stack',
      'recurring updates in siblings should not block expensive content in suspense boundary from committing',
    ],
    reason:
      'noop rendererSuspense 用例断言 Fiber 调度日志、hook replay、优先级与超时切换；Vuact noop renderer 基于 Vue 调度。',
  },
  {
    local: 'packages/vuact/src/__tests__/react-reconciler-19/Activity-test.tsx',
    caseNames: [
      'unstable-defer-without-hiding should never toggle the visibility of its children',
      'does not defer in legacy mode',
      'does defer in concurrent mode',
      'mounts without layout effects when hidden',
      'mounts/unmounts layout effects when visibility changes (starting visible)',
      'nested offscreen does not call componentWillUnmount when hidden',
      'mounts/unmounts layout effects when visibility changes (starting hidden)',
      'hides children of offscreen after layout effects are destroyed',
      'hides new insertions into an already hidden tree',
      'hides updated nodes inside an already hidden tree',
      'revealing a hidden tree at high priority does not cause tearing',
      'regression: Activity instance is sometimes null during setState',
      'class component setState callbacks do not fire until tree is visible',
      'does not call componentDidUpdate when reappearing a hidden class component',
      'when reusing old components (hidden -> visible), layout effects fire with same timing as if it were brand new',
      'when reusing old components (hidden -> visible), layout effects fire with same timing as if it were brand new (includes setState callback)',
      'defer passive effects when prerendering a new Activity tree',
      'do not defer passive effects when prerendering a new LegacyHidden tree',
      'passive effects are connected and disconnected when the visibility changes',
      "don't defer passive effects when prerendering in a tree whose effects are already connected",
      'does not mount effects when prerendering a nested Activity boundary',
      'reveal an outer Activity boundary without revealing an inner one',
      'reveal an inner Activity boundary without revealing an outer one on the same host child',
      'reveal an inner Suspense boundary without revealing an outer Activity on the same host child',
      'insertion effects are not disconnected when the visibility changes',
      'getSnapshotBeforeUpdate does not run in hidden trees',
    ],
    reason:
      'Activity 隐藏/显示、effect 时序和更新保留依赖 Fiber Activity 状态机；Vuact 采用可见性与 effect 近似实现。',
  },
  {
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ActivityLegacySuspense-test.tsx',
    caseNames: [
      'basic example of suspending inside hidden tree',
      'LegacyHidden does not handle suspense',
      'Regression: Suspending on hide should not infinite loop.',
      "suspending inside currently hidden tree that's switching to visible",
      "suspending inside currently visible tree that's switching to hidden",
      'updates at multiple priorities that suspend inside hidden tree',
      'detect updates to a hidden tree during a concurrent event',
    ],
    reason:
      'Activity 与旧版 Suspense 组合的显示/隐藏时序依赖 Fiber Activity 与 legacy Suspense 状态机。',
  },
  {
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ActivityStrictMode-test.tsx',
    caseNames: [
      'should trigger strict effects when offscreen is visible',
      'should not trigger strict effects when offscreen is hidden',
      'should double invoke effects on unsuspended child',
      'should double invoke effects on newly inserted children while Activity becomes visible',
    ],
    reason:
      'Activity 在 StrictMode 下的 effect 重放与隐藏子树行为依赖 Fiber 双调用/Activity 语义。',
  },
  {
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/ActivitySuspense-test.tsx',
    caseNames: [
      'basic example of suspending inside hidden tree',
      'LegacyHidden does not handle suspense',
      'Regression: Suspending on hide should not infinite loop.',
      "suspending inside currently hidden tree that's switching to visible",
      "suspending inside currently visible tree that's switching to hidden",
      'updates at multiple priorities that suspend inside hidden tree',
      'detect updates to a hidden tree during a concurrent event',
    ],
    reason:
      'Activity 与 Suspense 边界的打断/恢复和 effect 顺序依赖 Fiber Suspense 调度。',
  },
  {
    local:
      'packages/vuact/src/__tests__/react-reconciler-19/useSyncExternalStore-test.tsx',
    caseNames: [
      'detects interleaved mutations during a concurrent read before layout effects fire',
      'regression: suspending in shell after synchronously patching up store mutation',
      'detects store mutations that happened while an Activity subtree was hidden, even if the subtree bails out of rendering when revealed',
      'regression: does not infinite loop for only changing store reference in render',
    ],
    reason:
      '并发读取期间的 store mutation、tearing 与 Activity 隐藏快照语义依赖 React 并发渲染及 layout effect 交错时序。',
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
