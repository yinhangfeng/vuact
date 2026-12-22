import version from 'vuact-shared/src/ReactVersion';
import type { ReactNode } from 'react';
import type { ServerOptions } from 'react-dom/server';
import {
  appendBootstrapScripts,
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
  const abortedReason = () =>
    signal && signal.reason !== undefined
      ? signal.reason
      : new DOMException('The render was aborted.', 'AbortError');

  if (signal?.aborted) {
    const reason = abortedReason();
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

  let resolveAllReady!: () => void;
  const allReady = new Promise<void>((resolve) => {
    resolveAllReady = resolve;
  });

  let html = '';
  try {
    if (lifetimeController?.signal.aborted) {
      throw abortedReason();
    }
    html = await renderServerAsync(element, {
      identifierPrefix: options.identifierPrefix,
    });
    if (lifetimeController?.signal.aborted) {
      throw abortedReason();
    }
  } catch (error) {
    releaseLifetime();
    const normalized =
      error instanceof Error ? error : new Error(String(error));
    if (typeof options.onError === 'function') {
      options.onError(error, { componentStack: '' });
    }
    resolveAllReady();
    throw normalized;
  }

  const bytes = new TextEncoder().encode(appendBootstrapScripts(html, options));
  let streamReleased = false;
  const releaseOnce = () => {
    if (!streamReleased) {
      streamReleased = true;
      releaseLifetime();
    }
  };
  const stream = new ReadableStream<Uint8Array>(
    {
      pull(controller) {
        controller.enqueue(bytes);
        controller.close();
        releaseOnce();
      },
      cancel() {
        releaseOnce();
      },
    },
    { highWaterMark: 0 }
  ) as ReactDOMServerReadableStream;
  stream.allReady = allReady;
  resolveAllReady();
  return stream;
}

export default {
  version,
  renderToString,
  renderToStaticMarkup,
  renderToReadableStream,
};
