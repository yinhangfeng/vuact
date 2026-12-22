import version from 'vuact-shared/src/ReactVersion';
import type { ReactNode } from 'react';
import type { ServerOptions } from 'react-dom/server';
import {
  appendBootstrapScripts,
  buildStreamingUpdateHTML,
  splitStreamingBoundaryHTML,
  createServerStreamSession,
  renderServerAsync,
  renderServerSync,
} from './server-render';
import type {
  RenderToReadableStreamOptions,
  ReactDOMServerReadableStream,
} from './server';

export { version };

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

export async function renderToReadableStream(
  element: ReactNode,
  options: RenderToReadableStreamOptions = {}
): Promise<ReactDOMServerReadableStream> {
  const signal = options.signal;
  const getReason = () =>
    signal && signal.reason !== undefined
      ? signal.reason
      : new DOMException('The render was aborted.', 'AbortError');

  if (signal?.aborted) {
    const reason = getReason();
    if (typeof options.onError === 'function') {
      options.onError(reason, { componentStack: '' });
    }
    throw reason;
  }

  let lifetimeController: AbortController | undefined;
  if (signal) {
    lifetimeController = new AbortController();
    const lifetimeSignal = lifetimeController.signal;
    signal.addEventListener(
      'abort',
      () => {
        if (!lifetimeController!.signal.aborted) {
          lifetimeController!.abort(signal.reason);
        }
      },
      { signal: lifetimeSignal }
    );
  }
  let released = false;
  const releaseLifetime = () => {
    if (!released) {
      released = true;
      lifetimeController?.abort();
    }
  };

  const session = createServerStreamSession(element, {
    identifierPrefix: options.identifierPrefix,
    signal: lifetimeController?.signal,
    onError: options.onError,
  });

  let resolveAllReady!: () => void;
  const allReady = new Promise<void>((resolve) => {
    resolveAllReady = resolve;
  });

  let finalHTML: string | null = null;
  let finalUpdateHTML = '';
  let finalError: unknown = null;
  let hasFinalError = false;
  let notifyFinal: (() => void) | null = null;

  session.final.then(
    (html) => {
      const { cleanHTML, updates } = splitStreamingBoundaryHTML(html);
      finalUpdateHTML = buildStreamingUpdateHTML(updates);
      finalHTML = cleanHTML;
      resolveAllReady();
      notifyFinal?.();
    },
    (error) => {
      finalError = error;
      hasFinalError = true;
      resolveAllReady();
      notifyFinal?.();
    }
  );

  let shellHTML: string;
  try {
    shellHTML = await session.shell;
  } catch (error) {
    releaseLifetime();
    throw error;
  }
  // Allow an already-resolved final promise to settle before deciding whether
  // the stream should be emitted as one unit.
  await Promise.resolve();

  let streamCanceled = false;
  let sentShell = false;
  let pendingController: ReadableStreamDefaultController<Uint8Array> | null =
    null;
  let pendingResolve: (() => void) | null = null;
  const encoder = new TextEncoder();

  const flushFinal = (
    controller: ReadableStreamDefaultController<Uint8Array>
  ) => {
    if (streamCanceled) {
      return;
    }
    if (hasFinalError) {
      try {
        controller.error(finalError);
      } catch {}
      releaseLifetime();
      return;
    }
    const html = sentShell
      ? appendBootstrapScripts(finalUpdateHTML, options)
      : appendBootstrapScripts(finalHTML ?? '', options);
    try {
      if (html) {
        controller.enqueue(encoder.encode(html));
      }
      controller.close();
    } catch {}
    releaseLifetime();
  };

  const stream = new ReadableStream<Uint8Array>(
    {
      pull(controller) {
        if (finalHTML !== null || hasFinalError) {
          flushFinal(controller);
          return;
        }
        if (!sentShell) {
          sentShell = true;
          controller.enqueue(encoder.encode(shellHTML));
        }
        pendingController = controller;
        return new Promise<void>((resolve) => {
          pendingResolve = resolve;
          notifyFinal = () => {
            if (pendingController && !streamCanceled) {
              flushFinal(pendingController);
            }
            pendingResolve?.();
            pendingResolve = null;
            notifyFinal = null;
          };
        });
      },
      cancel() {
        streamCanceled = true;
        session.cancel();
        releaseLifetime();
        pendingResolve?.();
        pendingResolve = null;
      },
    },
    { highWaterMark: 0 }
  ) as ReactDOMServerReadableStream;
  stream.allReady = allReady;
  return stream;
}

export default {
  version,
  renderToString,
  renderToStaticMarkup,
  renderToReadableStream,
};
