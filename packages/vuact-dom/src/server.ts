/// <reference types="node" />
import { Readable } from 'node:stream';
import version from 'vuact-shared/src/ReactVersion';
import type { ServerOptions } from 'react-dom/server';
import type { ReactNode } from 'react';
import {
  appendBootstrapScripts,
  buildStreamingUpdateHTML,
  splitStreamingBoundaryHTML,
  createServerStreamSession,
  renderServerAsync,
  renderServerSync,
} from './server-render';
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
  const session = createServerStreamSession(element, {
    identifierPrefix: options.identifierPrefix,
    onError: options.onError,
  });

  let destination: NodeJS.WritableStream | null = null;
  let shellHTML: string | null = null;
  let finalHTML: string | null = null;
  let finalUpdateHTML = '';
  let wroteAnything = false;
  let shellWritten = false;
  let finalWritten = false;
  let finished = false;
  let shellFailed = false;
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
      destination.end(appendBootstrapScripts(finalHTML, options));
      return;
    }
    if (shellHTML !== null && !shellWritten) {
      shellWritten = true;
      wroteAnything = true;
      destination.write(shellHTML);
    }
    if (finalHTML !== null && !finalWritten) {
      finalWritten = true;
      finished = true;
      if (wroteAnything) {
        if (finalUpdateHTML) {
          destination.write(appendBootstrapScripts(finalUpdateHTML, options));
        }
      } else {
        destination.write(appendBootstrapScripts(finalHTML, options));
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

  session.shell.then(
    (html) => {
      shellHTML = html;
      notifyShellReady();
      scheduleWrite();
    },
    (error) => {
      if (shellFailed) {
        return;
      }
      shellFailed = true;
      if (typeof options.onShellError === 'function') {
        options.onShellError(error);
      }
      if (destination) {
        const normalized =
          error instanceof Error ? error : new Error(String(error));
        (destination as any).destroy(normalized);
      }
    }
  );
  session.final.then(
    (html) => {
      const { cleanHTML, updates } = splitStreamingBoundaryHTML(html);
      finalHTML = cleanHTML;
      finalUpdateHTML = buildStreamingUpdateHTML(updates);
      notifyAllReady();
      scheduleWrite();
    },
    () => {
      // Shell failure is reported through onShellError.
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
      if (finished || shellFailed) {
        return;
      }
      const abortReason =
        reason === undefined
          ? new Error('The render was aborted by the server without a reason.')
          : reason;
      session.abort(abortReason);
    },
  };
}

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
  renderToReadableStream,
};
