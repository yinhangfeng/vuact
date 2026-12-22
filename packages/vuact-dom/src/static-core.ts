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
  onError?: (
    error: unknown,
    errorInfo: { componentStack?: string }
  ) => string | void;
}

export interface StaticResult {
  prelude: ReadableStream;
}

export async function renderStaticHTML(
  element: ReactNode,
  options: StaticRenderOptions = {}
) {
  try {
    const html = await renderServerStaticPrerender(
      element,
      { identifierPrefix: options.identifierPrefix },
      { signal: options.signal, onError: options.onError }
    );
    if (html === '') {
      return '';
    }
    return appendBootstrapScripts(html, options);
  } catch (error) {
    if (typeof options.onError === 'function') {
      options.onError(error, { componentStack: '' });
    }
    throw error;
  }
}

export function createStaticReadableStream(html: string): ReadableStream {
  const bytes = new TextEncoder().encode(html);
  return new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(bytes);
      controller.close();
    },
  });
}
