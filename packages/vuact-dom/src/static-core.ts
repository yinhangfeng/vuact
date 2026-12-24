import type { ReactNode } from 'react';
import {
  appendBootstrapScripts,
  applyNamespaceURI,
  escapeHtmlAttribute,
  escapeInlineJSON,
  renderServerStaticPrerender,
  type BootstrapStreamOptions,
  type PostponedState,
} from './server-render';
export type { PostponedState } from './server-render';
import {
  buildSSRResourceHeaders,
  createSSRResourceState,
  enterSSRResourceState,
  renderSSRResourcePreloadTags,
} from './resource-hints';

export interface StaticRenderOptions extends BootstrapStreamOptions {
  identifierPrefix?: string;
  namespaceURI?: string;
  progressiveChunkSize?: number;
  /** Max Suspense resolution passes before prerendering bails out loudly. */
  maxSuspensePasses?: number;
  signal?: AbortSignal;
  onHeaders?: (headers: Record<string, string>) => void;
  importMap?: Record<string, unknown>;
  onError?: (
    error: unknown,
    errorInfo: { componentStack?: string }
  ) => string | void;
}

export interface StaticResult {
  postponed: PostponedState | null;
  prelude: ReadableStream;
}

export interface StaticRenderOutput {
  html: string;
  postponed: PostponedState | null;
  releaseLifetime: () => void;
}

function injectPreamble(html: string, preamble: string): string {
  if (!preamble) {
    return html;
  }
  const headOpen = /<head(?:\s[^>]*)?>/i.exec(html);
  if (headOpen) {
    const insertAt = headOpen.index + headOpen[0].length;
    return html.slice(0, insertAt) + preamble + html.slice(insertAt);
  }
  const htmlOpen = /<html(?:\s[^>]*)?>/i.exec(html);
  if (htmlOpen) {
    const insertAt = htmlOpen.index + htmlOpen[0].length;
    return (
      html.slice(0, insertAt) +
      `<head>${preamble}</head>` +
      html.slice(insertAt)
    );
  }
  return preamble + html;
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
    return {
      html: '',
      postponed: { version: 1, boundaries: [] },
      releaseLifetime: () => {},
    };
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
    const resources = createSSRResourceState(
      typeof options.onHeaders === 'function'
    );
    const restoreResources = enterSSRResourceState(resources);
    let html: string;
    let postponed: PostponedState | null;
    try {
      const result = await renderServerStaticPrerender(
        element,
        { identifierPrefix: options.identifierPrefix },
        {
          signal: renderSignal,
          namespaceURI: options.namespaceURI,
          progressiveChunkSize: options.progressiveChunkSize,
          maxSuspensePasses: options.maxSuspensePasses,
          onError: options.onError,
        }
      );
      html = result.html;
      postponed = result.postponed;
    } finally {
      restoreResources();
    }
    if (typeof options.onHeaders === 'function') {
      try {
        options.onHeaders(buildSSRResourceHeaders(resources));
      } catch (error) {
        if (typeof options.onError === 'function') {
          options.onError(error, { componentStack: '' });
        }
      }
    }
    if (html === '') {
      return { html: '', postponed, releaseLifetime };
    }
    const preambleParts: string[] = [];
    const preloadTags = renderSSRResourcePreloadTags(resources);
    if (preloadTags) {
      preambleParts.push(preloadTags);
    }
    if (options.importMap !== undefined) {
      const nonce = options.nonce
        ? ` nonce="${escapeHtmlAttribute(options.nonce)}"`
        : '';
      preambleParts.push(
        `<script type="importmap"${nonce}>${escapeInlineJSON(options.importMap)}</script>`
      );
    }
    html = applyNamespaceURI(html, options.namespaceURI);
    if (preambleParts.length > 0) {
      html = injectPreamble(html, preambleParts.join(''));
    }
    return {
      html: appendBootstrapScripts(html, options),
      postponed,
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

/**
 * Resume a previously prerendered tree from its postponed boundary descriptors.
 *
 * Design tradeoff: Vuact's SSR pipeline renders through the Vue server
 * renderer, so an in-flight suspended component cannot be serialized and
 * rehydrated from the postponed seed the way React 19's Fizz continuation can.
 * This entry performs a fresh prerender pass and carries the supplied
 * postponed descriptors through the result; boundaries listed in the seed
 * stay reported as postponed until their thenables settle in a later pass.
 */
export function normalizePostponed(
  postponed: PostponedState | null | undefined
): PostponedState | null {
  const boundaries = postponed?.boundaries ?? [];
  return boundaries.length > 0 ? { version: 1, boundaries } : null;
}

export async function resumeAndPrerender(
  element: ReactNode,
  postponed: PostponedState | null,
  options: StaticRenderOptions = {}
): Promise<StaticResult> {
  const output = await renderStaticHTMLWithLifetime(element, options);
  const seedBoundaries = postponed?.boundaries ?? [];
  const freshBoundaries = output.postponed?.boundaries ?? [];
  const merged: PostponedState = {
    version: 1,
    boundaries: [...seedBoundaries, ...freshBoundaries],
  };
  return {
    postponed: normalizePostponed(merged),
    prelude: createStaticReadableStream(output.html, output.releaseLifetime),
  };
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
