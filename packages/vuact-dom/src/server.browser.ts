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

export function renderToReadableStream(
  element: ReactNode,
  options: RenderToReadableStreamOptions = {}
): Promise<ReactDOMServerReadableStream> {
  let resolveAllReady!: () => void;
  const allReady = new Promise<void>((resolve) => {
    resolveAllReady = resolve;
  });
  let settled = false;
  const aborted = () => !!options.signal?.aborted;

  return new Promise((resolve) => {
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        const fail = (error: unknown) => {
          if (settled) {
            return;
          }
          settled = true;
          const normalized =
            error instanceof Error ? error : new Error(String(error));
          if (typeof options.onError === 'function') {
            options.onError(normalized, { componentStack: '' });
          }
          controller.error(normalized);
          resolveAllReady();
        };

        Promise.resolve()
          .then(() => {
            if (aborted()) {
              throw (
                options.signal?.reason ??
                new DOMException('The render was aborted.', 'AbortError')
              );
            }
            return renderServerAsync(element, {
              identifierPrefix: options.identifierPrefix,
            });
          })
          .then((html) => {
            if (settled) {
              return;
            }
            if (aborted()) {
              throw (
                options.signal?.reason ??
                new DOMException('The render was aborted.', 'AbortError')
              );
            }
            settled = true;
            controller.enqueue(
              new TextEncoder().encode(appendBootstrapScripts(html, options))
            );
            controller.close();
            resolveAllReady();
          })
          .catch(fail);
      },
    });

    (stream as ReactDOMServerReadableStream).allReady = allReady;
    resolve(stream as ReactDOMServerReadableStream);
  });
}

export default {
  version,
  renderToString,
  renderToStaticMarkup,
  renderToReadableStream,
};
