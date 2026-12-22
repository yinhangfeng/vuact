import type { ReactNode } from 'react';
import {
  appendBootstrapScripts,
  renderServerAsync,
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
  if (options.signal?.aborted) {
    throw (
      options.signal.reason ??
      new DOMException('The render was aborted.', 'AbortError')
    );
  }
  try {
    const html = await renderServerAsync(
      element,
      { identifierPrefix: options.identifierPrefix },
      true
    );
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
