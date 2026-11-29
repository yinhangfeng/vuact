export {};

declare global {
  const __DEV__: boolean;
  const __TEST_SCHEDULER__: boolean;
  const __PACKAGE_VERSION__: string;

  namespace React {
    type Usable<T> = PromiseLike<T> | Context<T>;

    function use<T>(usable: Usable<T>): T;

    function useOptimistic<State>(
      passthrough: State
    ): [State, Dispatch<State>];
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
