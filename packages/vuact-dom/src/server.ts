/// <reference types="node" />
import { Readable } from 'node:stream';
import version from 'vuact-shared/src/ReactVersion';
import type { ServerOptions } from 'react-dom/server';
import type { ReactNode } from 'react';
import {
  appendBootstrapScripts,
  createServerStreamSession,
  renderServerSync,
  type PostponedState,
} from './server-render';
// The Web Streams implementation lives in `server.browser.ts`. That module is
// env-neutral (it only depends on the Streams Standard and the shared SSR
// helpers) and is deliberately reused by this Node entry for
// `renderToReadableStream`; there is no Node-specific Web Stream build here.
import { renderToReadableStream as renderToReadableStreamBrowser } from './server.browser';

export interface BootstrapScriptDescriptor {
  src: string;
  integrity?: string;
  crossOrigin?: string;
}

export interface RenderToPipeableStreamOptions {
  identifierPrefix?: string;
  namespaceURI?: string;
  nonce?: string;
  bootstrapScriptContent?: string;
  bootstrapScripts?: Array<string | BootstrapScriptDescriptor>;
  bootstrapModules?: Array<string | BootstrapScriptDescriptor>;
  progressiveChunkSize?: number;
  /** External abort signal wired into the session's abort chain. */
  signal?: AbortSignal;
  onShellReady?: () => void;
  onShellError?: (error: unknown) => void;
  onAllReady?: () => void;
  onError?: (
    error: unknown,
    errorInfo: { componentStack?: string }
  ) => string | void;
  onFatalError?: (error: unknown) => void;
}

export interface RenderToReadableStreamOptions {
  identifierPrefix?: string;
  namespaceURI?: string;
  nonce?: string;
  bootstrapScriptContent?: string;
  bootstrapScripts?: Array<string | BootstrapScriptDescriptor>;
  bootstrapModules?: Array<string | BootstrapScriptDescriptor>;
  progressiveChunkSize?: number;
  signal?: AbortSignal;
  onError?: (
    error: unknown,
    errorInfo: { componentStack?: string }
  ) => string | void;
}

export interface PipeableStream {
  pipe: <Writable extends NodeJS.WritableStream>(
    destination: Writable
  ) => Writable;
  abort: (reason?: unknown) => void;
}

export interface ReactDOMServerReadableStream extends ReadableStream {
  allReady: Promise<void>;
}

export function renderToString(
  element: ReactNode,
  options?: ServerOptions
): string {
  return renderServerSync(element, options);
}

export function renderToStaticMarkup(
  element: ReactNode,
  options?: ServerOptions
): string {
  return renderServerSync(element, options, true);
}

function normalizeError(error: unknown): Error {
  if (error instanceof Error) {
    return error;
  }
  const normalized = new Error(String(error));
  (normalized as any).cause = error;
  return normalized;
}

function createNodeStream(
  element: ReactNode,
  options?: ServerOptions,
  staticMarkup = false
): Readable {
  const opts = options as any;
  const stream = new Readable({
    read() {},
  });
  let shellHTML: string | null = null;
  let finalHTML: string | null = null;
  let wroteShell = false;
  let finalWritten = false;
  let settled = false;
  const pendingUpdates: string[] = [];

  const destroyWithCause = (error: unknown) => {
    if (settled) {
      return;
    }
    settled = true;
    const normalized = normalizeError(error);
    if (typeof opts?.onError === 'function') {
      opts.onError(normalized, { componentStack: '' });
    }
    if (!stream.destroyed) {
      // Preserve the original failure as `cause` on the destroyed stream.
      stream.destroy(normalized);
    }
  };

  const session = createServerStreamSession(element, {
    identifierPrefix: options?.identifierPrefix,
    namespaceURI: (options as RenderToPipeableStreamOptions)?.namespaceURI,
    progressiveChunkSize: (options as RenderToPipeableStreamOptions)
      ?.progressiveChunkSize,
    signal: (options as RenderToPipeableStreamOptions)?.signal,
    onError: opts?.onError,
    onUpdate(updateHTML) {
      pendingUpdates.push(updateHTML);
      flush();
    },
  });

  const flush = () => {
    if (settled) {
      return;
    }
    if (finalHTML !== null && !wroteShell) {
      wroteShell = true;
      finalWritten = true;
      settled = true;
      stream.push(appendBootstrapScripts(finalHTML, options as any));
      stream.push(null);
      return;
    }
    if (shellHTML !== null && !wroteShell) {
      wroteShell = true;
      stream.push(shellHTML);
    }
    if (wroteShell && pendingUpdates.length > 0) {
      for (const update of pendingUpdates.splice(0, pendingUpdates.length)) {
        stream.push(update);
      }
    }
    if (finalHTML !== null && !finalWritten) {
      finalWritten = true;
      settled = true;
      const bootstrap = appendBootstrapScripts('', options as any);
      if (wroteShell && bootstrap) {
        stream.push(bootstrap);
      }
      stream.push(null);
    }
  };

  session.shell.then((html) => {
    shellHTML = html;
    flush();
  }, destroyWithCause);
  session.final.then((html) => {
    finalHTML = html;
    flush();
  }, destroyWithCause);
  return stream;
}

export function renderToNodeStream(
  element: ReactNode,
  options?: ServerOptions
): NodeJS.ReadableStream {
  return createNodeStream(element, options, false);
}

export function renderToStaticNodeStream(
  element: ReactNode,
  options?: ServerOptions
): NodeJS.ReadableStream {
  return createNodeStream(element, options, true);
}

export function renderToPipeableStream(
  element: ReactNode,
  options: RenderToPipeableStreamOptions = {},
  postponedSeed?: PostponedState | null
): PipeableStream {
  const pendingUpdates: string[] = [];
  let sessionErrored = false;
  const session = createServerStreamSession(element, {
    identifierPrefix: options.identifierPrefix,
    namespaceURI: options.namespaceURI,
    progressiveChunkSize: options.progressiveChunkSize,
    signal: options.signal,
    postponed: postponedSeed ?? null,
    onError(error, errorInfo) {
      sessionErrored = true;
      if (typeof options.onError === 'function') {
        options.onError(error, errorInfo);
      }
    },
    onUpdate(updateHTML) {
      pendingUpdates.push(updateHTML);
      scheduleWrite();
    },
  });

  let destination: NodeJS.WritableStream | null = null;
  let shellHTML: string | null = null;
  let finalHTML: string | null = null;
  let wroteAnything = false;
  let shellWritten = false;
  let finalWritten = false;
  let finished = false;
  let shellFailed = false;
  let earlyAbortPending: unknown = null;
  let destinationEnded = false;
  let shellReadyNotified = false;
  let allReadyNotified = false;
  let writeScheduled = false;
  const errorInfo = { componentStack: '' };

  const notifyAllReady = () => {
    if (!allReadyNotified && !shellFailed) {
      allReadyNotified = true;
      if (typeof options.onAllReady === 'function') {
        options.onAllReady();
      }
    }
  };

  const notifyShellReady = () => {
    if (!shellReadyNotified && !shellFailed) {
      shellReadyNotified = true;
      if (typeof options.onShellReady === 'function') {
        options.onShellReady();
      }
    }
  };

  const maybeWrite = () => {
    writeScheduled = false;
    if (!destination || finished || destinationEnded) {
      return;
    }
    if (finalHTML !== null && !wroteAnything) {
      wroteAnything = true;
      finalWritten = true;
      shellWritten = true;
      finished = true;
      detachExternalSignal();
      destination.end(appendBootstrapScripts(finalHTML, options as any));
      return;
    }
    if (shellHTML !== null && !shellWritten) {
      shellWritten = true;
      wroteAnything = true;
      destination.write(shellHTML);
    }
    if (shellWritten && pendingUpdates.length > 0) {
      const updates = pendingUpdates.splice(0, pendingUpdates.length);
      for (const update of updates) {
        destination.write(update);
      }
    }
    if (finalHTML !== null && !finalWritten) {
      finalWritten = true;
      finished = true;
      detachExternalSignal();
      if (wroteAnything) {
        const bootstrap = appendBootstrapScripts('', options as any);
        if (bootstrap) {
          destination.write(bootstrap);
        }
      } else {
        destination.write(appendBootstrapScripts(finalHTML, options as any));
      }
      destination.end();
    }
  };

  const scheduleWrite = () => {
    if (writeScheduled) {
      return;
    }
    writeScheduled = true;
    Promise.resolve().then(maybeWrite);
  };

  // The session is the single source of `onError` notifications for render
  // failures/aborts (it reports through the wrapped callback above). This
  // helper only normalizes the error and invokes onFatalError, avoiding a
  // duplicate onError call when shell/final rejects.
  const reportFatal = (error: unknown) => {
    const normalized = normalizeError(error);
    if (typeof options.onFatalError === 'function') {
      options.onFatalError(normalized);
    }
    return normalized;
  };

  const externalSignal = options.signal;
  let externalAbortListener: (() => void) | null = null;
  const detachExternalSignal = () => {
    if (externalSignal && externalAbortListener) {
      externalSignal.removeEventListener('abort', externalAbortListener);
      externalAbortListener = null;
    }
  };
  if (externalSignal) {
    externalAbortListener = () => {
      if (finished || shellFailed || earlyAbortPending !== null) {
        return;
      }
      const reason =
        externalSignal.reason !== undefined
          ? externalSignal.reason
          : new DOMException('The render was aborted.', 'AbortError');
      earlyAbortPending = reason;
      session.abort(reason);
    };
    if (externalSignal.aborted) {
      externalAbortListener();
    } else {
      externalSignal.addEventListener('abort', externalAbortListener, {
        once: true,
      });
    }
  }

  session.shell.then(
    (html) => {
      if (earlyAbortPending !== null) {
        const abortReason = earlyAbortPending;
        earlyAbortPending = null;
        shellFailed = true;
        finished = true;
        detachExternalSignal();
        const normalized = normalizeError(abortReason);
        if (typeof options.onError === 'function' && !sessionErrored) {
          options.onError(normalized, errorInfo);
        }
        if (typeof options.onShellError === 'function') {
          options.onShellError(normalized);
        }
        if (typeof options.onFatalError === 'function') {
          options.onFatalError(normalized);
        }
        if (destination) {
          (destination as any).destroy(normalized);
        }
        return;
      }
      shellHTML = html;
      notifyShellReady();
      scheduleWrite();
    },
    (error) => {
      if (shellFailed) {
        return;
      }
      shellFailed = true;
      detachExternalSignal();
      const normalized = reportFatal(error);
      if (typeof options.onShellError === 'function') {
        options.onShellError(normalized);
      }
      if (destination) {
        (destination as any).destroy(normalized);
      }
    }
  );
  session.final.then(
    (html) => {
      if (shellFailed || earlyAbortPending !== null) {
        return;
      }
      finalHTML = html;
      notifyAllReady();
      scheduleWrite();
    },
    (error) => {
      // A rejection after the shell has been sent is a fatal error: tear the
      // destination down with the error (preserving its cause) and surface it
      // through onError/onFatalError instead of hanging the stream.
      if (shellFailed) {
        return;
      }
      detachExternalSignal();
      const normalized = reportFatal(error);
      finished = true;
      if (!shellReadyNotified) {
        shellFailed = true;
        if (typeof options.onShellError === 'function') {
          options.onShellError(normalized);
        }
      }
      if (destination) {
        (destination as any).destroy(normalized);
      }
    }
  );

  return {
    pipe<Writable extends NodeJS.WritableStream>(dest: Writable): Writable {
      destination = dest;
      const onDestinationDone = () => {
        if (finished || shellFailed || destinationEnded) {
          return;
        }
        destinationEnded = true;
        const destError = new Error(
          'The destination stream errored while writing data.'
        );
        if (typeof options.onError === 'function') {
          options.onError(destError, errorInfo);
        }
        session.cancelSilently();
      };
      if (typeof (dest as any).on === 'function') {
        (dest as any).once('finish', onDestinationDone);
        (dest as any).once('close', onDestinationDone);
        (dest as any).once('error', () => {
          // Writing errors are surfaced by the destination stream itself.
        });
      }
      if (finalHTML !== null) {
        maybeWrite();
      } else {
        scheduleWrite();
      }
      return dest;
    },
    abort(reason?: unknown) {
      if (finished || shellFailed || earlyAbortPending !== null) {
        return;
      }
      const abortReason =
        reason === undefined
          ? new Error('The render was aborted by the server without a reason.')
          : reason;
      if (!shellReadyNotified) {
        earlyAbortPending = abortReason;
      }
      session.abort(abortReason);
    },
  };
}

/**
 * Resume a previously prerendered tree from its postponed boundary descriptors,
 * streaming the result through a pipeable Node stream.
 *
 * Design tradeoff: Vuact's SSR renders through the Vue server renderer, so an
 * in-flight suspended component cannot be serialized and continued from the
 * postponed seed the way React 19's Fizz continuation can. The postponed seed
 * is carried into the session state for boundary matching; rendering otherwise
 * follows the normal pipeable flow.
 */
export function resumeToPipeableStream(
  element: ReactNode,
  postponed: PostponedState | null,
  options: RenderToPipeableStreamOptions = {}
): PipeableStream {
  return renderToPipeableStream(element, options, postponed);
}

/** Alias for {@link resumeToPipeableStream}, matching the React 19 server API. */
export const resume = resumeToPipeableStream;

export function renderToReadableStream(
  element: ReactNode,
  options: RenderToReadableStreamOptions = {}
): Promise<ReactDOMServerReadableStream> {
  return renderToReadableStreamBrowser(element, options);
}

export { version };

export default {
  version,
  renderToString,
  renderToStaticMarkup,
  renderToNodeStream,
  renderToStaticNodeStream,
  renderToPipeableStream,
  resumeToPipeableStream,
  resume,
  renderToReadableStream,
};
