export {};

declare global {
  const __DEV__: boolean;
  const __TEST_SCHEDULER__: boolean;
  const __PACKAGE_VERSION__: string;

  namespace React {
    type Usable<T> = PromiseLike<T> | Context<T>;

    function use<T>(usable: Usable<T>): T;

    function useEffectEvent<T extends Function>(callback: T): T;

    function cache<CachedFunction extends Function>(
      fn: CachedFunction
    ): CachedFunction;

    function cacheSignal(): null;

    function addTransitionType(type: string): void;

    function captureOwnerStack(): string | null;

    const Activity: any;
    const ViewTransition: any;
    const unstable_SuspenseList: any;
    const unstable_LegacyHidden: any;
    const unstable_Scope: any;
    const unstable_TracingMarker: any;
    const optimisticKey: symbol;
    const __COMPILER_RUNTIME: { c: Function };
    const __CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE: any;
    function unstable_startGestureTransition(...args: any[]): never;

    function useOptimistic<State>(passthrough: State): [State, Dispatch<State>];
    function useOptimistic<State, Action>(
      passthrough: State,
      reducer: (state: State, action: Action) => State
    ): [State, Dispatch<Action>];

    function useActionState<State, Payload>(
      action: (
        state: Awaited<State>,
        payload: Payload
      ) => State | Promise<State>,
      initialState: Awaited<State>,
      permalink?: string
    ): [
      state: Awaited<State>,
      dispatch: (payload?: Payload) => void,
      isPending: boolean,
    ];
  }

  namespace ReactDOM {
    interface FormStatus {
      pending: boolean;
      data: FormData | null;
      method: string | null;
      action: string | ((formData: FormData) => void | Promise<void>) | null;
    }

    interface PreloadOptions {
      as: string;
      crossOrigin?: string;
      fetchPriority?: 'high' | 'low' | 'auto';
      imageSrcSet?: string;
      imageSizes?: string;
      media?: string;
      integrity?: string;
      nonce?: string;
      referrerPolicy?: ReferrerPolicy;
      type?: string;
    }

    interface PreconnectOptions {
      crossOrigin?: string;
    }

    function prefetchDNS(href: string): void;
    function preconnect(href: string, options?: PreconnectOptions): void;
    function preload(href: string, options: PreloadOptions): void;
    function preloadModule(href: string, options?: object): void;
    function preinit(href: string, options?: object): void;
    function preinitModule(href: string, options?: object): void;
    function requestFormReset(form: HTMLFormElement): void;
  }
}

declare module 'react-dom/client' {
  interface RootOptions {
    onCaughtError?: (
      error: unknown,
      errorInfo: { componentStack?: string | null }
    ) => void;
    onUncaughtError?: (
      error: unknown,
      errorInfo: { componentStack?: string | null }
    ) => void;
    onRecoverableError?: (
      error: unknown,
      errorInfo: { componentStack?: string | null }
    ) => void;
  }

  interface HydrationOptions {
    onCaughtError?: (
      error: unknown,
      errorInfo: { componentStack?: string | null }
    ) => void;
    onUncaughtError?: (
      error: unknown,
      errorInfo: { componentStack?: string | null }
    ) => void;
    onRecoverableError?: (
      error: unknown,
      errorInfo: { componentStack?: string | null }
    ) => void;
  }
}
