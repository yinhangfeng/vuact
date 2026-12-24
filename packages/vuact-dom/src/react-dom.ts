import type ReactDOM from 'react-dom';
import {
  flushAll,
  flushJobs,
  REACT_RECOVERABLE_TYPE,
  useActionState,
} from 'vuact';
import version from 'vuact-shared/src/ReactVersion';
import type { PreloadOptions } from 'react-dom';
import { createRoot, hydrateRoot } from './root';
import { createPortal } from './portal';
import { findDOMNode } from './find-dom-node';
import { render, hydrate, unmountComponentAtNode } from './render';
import { Internals } from './internals';
import {
  requestFormReset as requestFormResetImpl,
  useFormStatus,
} from './components/form/use-form-status';

const flushSync: typeof ReactDOM.flushSync = function flushSync<R>(
  fn?: () => R
): R {
  const result = fn?.();
  flushAll();
  return result!;
};

const unstable_batchedUpdates: typeof ReactDOM.unstable_batchedUpdates =
  function unstable_batchedUpdates(callback: any, arg?: any) {
    const result = callback(arg);
    // TODO react19 batchedUpdates 没有实际作用
    flushJobs();
    return result;
  };

import {
  prefetchDNS,
  preconnect,
  preload,
  preloadModule,
  preinit,
  preinitModule,
} from './resource-hints';

const browser = function browser(reason?: unknown): {
  $$typeof: symbol;
  _reason: unknown;
} {
  return {
    $$typeof: REACT_RECOVERABLE_TYPE,
    _reason: reason,
  };
};

const requestFormReset: typeof ReactDOM.requestFormReset =
  function requestFormReset(form: HTMLFormElement) {
    requestFormResetImpl(form);
  };

function unstable_createEventHandle() {
  return null;
}

export {
  Internals as __SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED,
  Internals as __DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,
  browser,
  createPortal,
  createRoot,
  hydrateRoot,
  findDOMNode,
  flushSync,
  hydrate,
  render,
  unmountComponentAtNode,
  prefetchDNS,
  preconnect,
  preload,
  preloadModule,
  preinit,
  preinitModule,
  requestFormReset,
  unstable_batchedUpdates,
  unstable_createEventHandle,
  useFormStatus,
  // React 19 renamed useFormState to useActionState. Keep the historical
  // useFormState name as a compatibility shim alias for the old API.
  useActionState as useFormState,
  version,
};
