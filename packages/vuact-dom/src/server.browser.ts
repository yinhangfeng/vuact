import version from 'vuact-shared/src/ReactVersion';
import type { ReactNode } from 'react';
import type { ServerOptions } from 'react-dom/server';
import {
  appendBootstrapScripts,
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

  const pendingUpdates: string[] = [];
  let resolveAllReady!: () => void;
  const allReady = new Promise<void>((resolve) => {
    resolveAllReady = resolve;
  });

  let finalHTML: string | null = null;
  let finalError: unknown = null;
  let hasFinalError = false;
  let notifyReader: (() => void) | null = null;

  const session = createServerStreamSession(element, {
    identifierPrefix: options.identifierPrefix,
    namespaceURI: options.namespaceURI,
    progressiveChunkSize: options.progressiveChunkSize,
    signal: lifetimeController?.signal,
    onError: options.onError,
    onUpdate(updateHTML) {
      pendingUpdates.push(updateHTML);
      notifyReader?.();
    },
  });

  session.final.then(
    (html) => {
      finalHTML = html;
      resolveAllReady();
      notifyReader?.();
    },
    (error) => {
      finalError = error;
      hasFinalError = true;
      resolveAllReady();
      notifyReader?.();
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
  if (signal?.aborted) {
    releaseLifetime();
    const reason = getReason();
    if (typeof options.onError === 'function') {
      options.onError(reason, { componentStack: '' });
    }
    throw reason;
  }

  let streamCanceled = false;
  let sentShell = false;
  let waitingController: ReadableStreamDefaultController<Uint8Array> | null =
    null;
  let waitingResolve: (() => void) | null = null;
  const encoder = new TextEncoder();

  const drain = (
    controller: ReadableStreamDefaultController<Uint8Array>
  ): 'closed' | 'enqueued' | 'waiting' => {
    if (streamCanceled) {
      return 'closed';
    }
    if (!sentShell && finalHTML !== null) {
      try {
        const html = appendBootstrapScripts(finalHTML, options);
        if (html) {
          controller.enqueue(encoder.encode(html));
        }
        controller.close();
      } catch {}
      sentShell = true;
      releaseLifetime();
      return 'closed';
    }
    if (hasFinalError) {
      try {
        controller.error(finalError);
      } catch {}
      sentShell = true;
      releaseLifetime();
      return 'closed';
    }
    let enqueued = false;
    try {
      if (!sentShell) {
        sentShell = true;
        controller.enqueue(encoder.encode(shellHTML));
        enqueued = true;
      }
      while (pendingUpdates.length > 0) {
        controller.enqueue(encoder.encode(pendingUpdates.shift() as string));
        enqueued = true;
      }
      if (finalHTML !== null) {
        const bootstrap = appendBootstrapScripts('', options);
        if (bootstrap) {
          controller.enqueue(encoder.encode(bootstrap));
          enqueued = true;
        }
        controller.close();
        releaseLifetime();
        return 'closed';
      }
    } catch {}
    return enqueued ? 'enqueued' : 'waiting';
  };

  const wakeReader = () => {
    if (streamCanceled || !waitingController) {
      return;
    }
    const controller = waitingController;
    const resolve = waitingResolve;
    const status = drain(controller);
    if (status !== 'waiting') {
      waitingController = null;
      waitingResolve = null;
      resolve?.();
    }
  };
  notifyReader = wakeReader;

  const stream = new ReadableStream<Uint8Array>(
    {
      pull(controller) {
        if (streamCanceled) {
          return;
        }
        const status = drain(controller);
        if (status === 'closed' || status === 'enqueued') {
          return;
        }
        waitingController = controller;
        return new Promise<void>((resolve) => {
          waitingResolve = resolve;
        });
      },
      cancel() {
        streamCanceled = true;
        session.cancel();
        releaseLifetime();
        waitingResolve?.();
        waitingResolve = null;
        waitingController = null;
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
