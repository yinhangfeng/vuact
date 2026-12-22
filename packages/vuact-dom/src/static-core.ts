import type { ReactNode } from 'react';
import {
  appendBootstrapScripts,
  renderServerStaticPrerender,
  type BootstrapStreamOptions,
} from './server-render';

export interface StaticRenderOptions extends BootstrapStreamOptions {
  identifierPrefix?: string;
  namespaceURI?: string;
  progressiveChunkSize?: number;
  signal?: AbortSignal;
  onHeaders?: (headers: Headers) => void;
  onError?: (
    error: unknown,
    errorInfo: { componentStack?: string }
  ) => string | void;
}

export interface StaticResult {
  postponed: null;
  prelude: ReadableStream;
}

export interface StaticRenderOutput {
  html: string;
  releaseLifetime: () => void;
}

export async function renderStaticHTMLWithLifetime(
  element: ReactNode,
  options: StaticRenderOptions = {}
): Promise<StaticRenderOutput> {
  const signal = options.signal;
  if (signal?.aborted) {
    const reason =
      signal.reason !== undefined
        ? signal.reason
        : new DOMException('The render was aborted.', 'AbortError');
    if (typeof options.onError === 'function') {
      options.onError(reason, { componentStack: '' });
    }
    return { html: '', releaseLifetime: () => {} };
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
  const renderSignal = lifetimeController?.signal;

  try {
    const html = await renderServerStaticPrerender(
      element,
      { identifierPrefix: options.identifierPrefix },
      { signal: renderSignal, onError: options.onError }
    );
    if (typeof options.onHeaders === 'function') {
      try {
        options.onHeaders(new Headers());
      } catch (error) {
        if (typeof options.onError === 'function') {
          options.onError(error, { componentStack: '' });
        }
      }
    }
    if (html === '') {
      return { html: '', releaseLifetime };
    }
    return {
      html: appendBootstrapScripts(html, options),
      releaseLifetime,
    };
  } catch (error) {
    releaseLifetime();
    if (typeof options.onError === 'function') {
      options.onError(error, { componentStack: '' });
    }
    throw error;
  }
}

export async function renderStaticHTML(
  element: ReactNode,
  options: StaticRenderOptions = {}
) {
  const result = await renderStaticHTMLWithLifetime(element, options);
  result.releaseLifetime();
  return result.html;
}

export function createStaticReadableStream(
  html: string,
  onConsumed?: () => void
): ReadableStream {
  const bytes = new TextEncoder().encode(html);
  let released = false;
  const release = () => {
    if (!released) {
      released = true;
      onConsumed?.();
    }
  };
  return new ReadableStream<Uint8Array>(
    {
      pull(controller) {
        controller.enqueue(bytes);
        controller.close();
        release();
      },
      cancel() {
        release();
      },
    },
    { highWaterMark: 0 }
  );
}
