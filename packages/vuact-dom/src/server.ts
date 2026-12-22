/// <reference types="node" />
import { Readable } from 'node:stream';
import version from 'vuact-shared/src/ReactVersion';
import type { ServerOptions } from 'react-dom/server';
import type { ReactNode } from 'react';
import {
  appendBootstrapScripts,
  renderServerAsync,
  renderServerSync,
} from './server-render';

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

function createNodeStream(
  element: ReactNode,
  options?: ServerOptions,
  staticMarkup = false
): Readable {
  const stream = new Readable({
    read() {},
  });
  Promise.resolve()
    .then(() =>
      staticMarkup
        ? renderToStaticMarkup(element, options)
        : renderToNodeStreamHTML(element, options)
    )
    .then(
      (html) => {
        stream.push(html);
        stream.push(null);
      },
      (error) => {
        stream.destroy(
          error instanceof Error ? error : new Error(String(error))
        );
      }
    );
  return stream;
}

async function renderToNodeStreamHTML(
  element: ReactNode,
  options?: ServerOptions
): Promise<string> {
  // renderToString is synchronous for synchronous trees. Use the async Vue
  // renderer for streams so suspended/async component setups can finish.
  return renderServerAsync(element, options);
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
  options: RenderToPipeableStreamOptions = {}
): PipeableStream {
  let destination: NodeJS.WritableStream | null = null;
  let html: string | null = null;
  let completed = false;
  let flushed = false;
  let aborted = false;
  let shellReady = false;

  const flush = () => {
    if (!destination || !completed || flushed || html === null) {
      return;
    }
    flushed = true;
    destination.write(html);
    destination.end();
  };

  const errorInfo = { componentStack: '' };

  const fail = (error: unknown) => {
    const normalized =
      error instanceof Error ? error : new Error(String(error));
    if (typeof options.onError === 'function') {
      options.onError(normalized, errorInfo);
    }
    if (!shellReady) {
      if (typeof options.onShellError === 'function') {
        options.onShellError(normalized);
      } else if (typeof options.onFatalError === 'function') {
        options.onFatalError(normalized);
      }
    } else {
      if (typeof options.onFatalError === 'function') {
        options.onFatalError(normalized);
      }
      if (destination) {
        destination.end();
      }
    }
  };

  Promise.resolve()
    .then(() => renderToNodeStreamHTML(element, options))
    .then((result) => {
      if (aborted) {
        return;
      }
      html = appendBootstrapScripts(result, options);
      completed = true;
      shellReady = true;
      if (typeof options.onShellReady === 'function') {
        options.onShellReady();
      }
      if (!aborted && typeof options.onAllReady === 'function') {
        options.onAllReady();
      }
      flush();
    })
    .catch(fail);

  return {
    pipe<Writable extends NodeJS.WritableStream>(dest: Writable): Writable {
      destination = dest;
      flush();
      return dest;
    },
    abort(reason?: unknown) {
      if (completed || aborted) {
        return;
      }
      aborted = true;
      const error =
        reason instanceof Error
          ? reason
          : new Error(
              reason === undefined
                ? 'The render was aborted by the server without a reason.'
                : String(reason)
            );
      if (typeof options.onError === 'function') {
        options.onError(error, errorInfo);
      }
      if (!shellReady && typeof options.onShellError === 'function') {
        options.onShellError(error);
      }
      if (destination) {
        destination.end();
      }
    },
  };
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

  return new Promise((resolve, reject) => {
    const stream = new ReadableStream({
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
                options.signal?.reason ?? new Error('The render was aborted.')
              );
            }
            return renderToNodeStreamHTML(element, options);
          })
          .then((html) => {
            if (settled) {
              return;
            }
            if (aborted()) {
              throw (
                options.signal?.reason ?? new Error('The render was aborted.')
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
    } as UnderlyingSource<Uint8Array>);

    (stream as ReactDOMServerReadableStream).allReady = allReady;
    resolve(stream as ReactDOMServerReadableStream);
  });
}

export { version };

export default {
  version,
  renderToString,
  renderToStaticMarkup,
  renderToNodeStream,
  renderToStaticNodeStream,
  renderToPipeableStream,
  renderToReadableStream,
};
