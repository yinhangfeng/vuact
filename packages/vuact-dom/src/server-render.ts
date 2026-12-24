/// <reference types="node" />
import {
  renderToString as vRenderToString,
  ssrRenderVNode,
} from '@vue/server-renderer';
import { createApp, createVNode } from 'vue';
import type { ReactNode } from 'react';
import type { ServerOptions } from 'react-dom/server';
import { createRootNode } from './render';

export interface BootstrapScriptDescriptor {
  src: string;
  integrity?: string;
  crossOrigin?: string;
}

export interface BootstrapStreamOptions {
  nonce?: string;
  bootstrapScriptContent?: string;
  bootstrapScripts?: Array<string | BootstrapScriptDescriptor>;
  bootstrapModules?: Array<string | BootstrapScriptDescriptor>;
}

export function escapeHtmlAttribute(value: unknown) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Attach the requested document/root namespace declaration to the first root
 * element when a non-default `namespaceURI` was supplied.
 *
 * Shared by the static prerender path (`static-core.ts`) and the streaming
 * path (`finalizeStreamHTML`), so both honor `namespaceURI` identically.
 */
export function applyNamespaceURI(html: string, namespaceURI?: string): string {
  if (!namespaceURI) {
    return html;
  }
  const match = /^([\s\S]*?<)([a-zA-Z][^\s/>]*)([^>]*)/.exec(html);
  if (!match) {
    return html;
  }
  const [, before, tag, attrs] = match;
  if (/\sxmlns=/.test(attrs)) {
    return html;
  }
  return (
    before +
    tag +
    ` xmlns="${escapeHtmlAttribute(namespaceURI)}"` +
    attrs +
    html.slice(match[0].length)
  );
}

/**
 * Escape the body of an inline classic `<script>` block.
 *
 * Mirrors React Fizz: `<script` / `</script>` sequences are neutralized so the
 * injected source cannot close the block; HTML-comment delimiters and the
 * U+2028 / U+2029 are deliberately left untouched in classic scripts: they
 * are valid line terminators in JS source (and React Fizz does the same).
 */
export function escapeInlineClassicScript(source: unknown): string {
  return String(source)
    .replace(
      /(<\/|<)(s)(cript)/gi,
      (_match, prefix: string, s: string, rest: string) =>
        prefix + (s === 's' ? '\\u0073' : '\\u0053') + rest
    )
    .replace(/<!--/g, '<\\!--')
    .replace(/-->/g, '\\-->');
}

/**
 * Serialize a value for an inline `<script type="importmap">` (or module
 * script) body. JSON is stringified first, then `<` and the U+2028 / U+2029
 * separators are escaped as JSON unicode escapes, matching React Fizz.
 */
export function escapeInlineJSON(value: unknown): string {
  return JSON.stringify(value).replace(/[<\u2028\u2029]/g, (ch) =>
    ch === '<' ? '\\u003c' : ch === '\u2028' ? '\\u2028' : '\\u2029'
  );
}

function renderBootstrapScriptTag(
  descriptor: string | BootstrapScriptDescriptor,
  options: BootstrapStreamOptions,
  module: boolean
) {
  const normalized =
    typeof descriptor === 'string' ? { src: descriptor } : descriptor;
  if (!normalized || typeof normalized.src !== 'string') {
    return '';
  }
  let attrs = '';
  if (module) {
    attrs += ' type="module"';
  }
  attrs += ` src="${escapeHtmlAttribute(normalized.src)}"`;
  if (options.nonce) {
    attrs += ` nonce="${escapeHtmlAttribute(options.nonce)}"`;
  }
  if (normalized.integrity) {
    attrs += ` integrity="${escapeHtmlAttribute(normalized.integrity)}"`;
  }
  if (normalized.crossOrigin) {
    attrs += ` crossorigin="${escapeHtmlAttribute(normalized.crossOrigin)}"`;
  }
  attrs += ' async=""';
  return `<script${attrs}></script>`;
}

function renderBootstrapPreloadTag(
  descriptor: string | BootstrapScriptDescriptor,
  options: BootstrapStreamOptions,
  module: boolean
) {
  const normalized =
    typeof descriptor === 'string' ? { src: descriptor } : descriptor;
  if (!normalized || typeof normalized.src !== 'string') {
    return '';
  }
  let attrs = module
    ? ' rel="modulepreload" fetchPriority="low"'
    : ' rel="preload" as="script" fetchPriority="low"';
  if (options.nonce) {
    attrs += ` nonce="${escapeHtmlAttribute(options.nonce)}"`;
  }
  attrs += ` href="${escapeHtmlAttribute(normalized.src)}"`;
  if (normalized.integrity) {
    attrs += ` integrity="${escapeHtmlAttribute(normalized.integrity)}"`;
  }
  if (normalized.crossOrigin) {
    attrs += ` crossorigin="${escapeHtmlAttribute(normalized.crossOrigin)}"`;
  }
  return `<link${attrs}/>`;
}

function renderBootstrapPreloads(options: BootstrapStreamOptions): string {
  const preloads: string[] = [];
  for (const script of options.bootstrapScripts || []) {
    preloads.push(renderBootstrapPreloadTag(script, options, false));
  }
  for (const module of options.bootstrapModules || []) {
    preloads.push(renderBootstrapPreloadTag(module, options, true));
  }
  return preloads.join('');
}

function injectBootstrapPreloads(html: string, preloads: string): string {
  if (!preloads) {
    return html;
  }
  const headOpen = /<head(?:\s[^>]*)?>/i.exec(html);
  if (headOpen) {
    const insertAt = headOpen.index + headOpen[0].length;
    return html.slice(0, insertAt) + preloads + html.slice(insertAt);
  }
  return preloads + html;
}

export function appendBootstrapScripts(
  html: string,
  options?: BootstrapStreamOptions
): string {
  if (!options) {
    return html;
  }
  const tags: string[] = [];
  const shellId = `_${(options as any).identifierPrefix || ''}R_`;
  if (options.bootstrapScriptContent) {
    const nonce = options.nonce
      ? ` nonce="${escapeHtmlAttribute(options.nonce)}"`
      : '';
    tags.push(
      `<script${nonce} id="${escapeHtmlAttribute(shellId)}">${escapeInlineClassicScript(options.bootstrapScriptContent)}</script>`
    );
  }
  for (const script of options.bootstrapScripts || []) {
    tags.push(renderBootstrapScriptTag(script, options, false));
  }
  for (const module of options.bootstrapModules || []) {
    tags.push(renderBootstrapScriptTag(module, options, true));
  }
  if (tags.length === 0) {
    return html;
  }
  const withPreloads = injectBootstrapPreloads(
    html,
    renderBootstrapPreloads(options)
  );
  const markup = tags.join('');
  const bodyCloseIndex = withPreloads.lastIndexOf('</body>');
  if (bodyCloseIndex !== -1) {
    return (
      withPreloads.slice(0, bodyCloseIndex) +
      markup +
      withPreloads.slice(bodyCloseIndex)
    );
  }
  return withPreloads + markup;
}

export interface SSRPendingEntry {
  thenable: PromiseLike<unknown>;
  boundaryId: number;
  settled: boolean;
  rejected: boolean;
  reason?: unknown;
}

export interface SSRBoundaryCacheEntry {
  status: 'pending' | 'resolved' | 'errored';
  pending?: SSRPendingEntry[];
  retry?: boolean;
  html?: string;
  fallbackHtml?: string;
}

export interface SSRSuspenseState {
  counter: number;
  suspended: Set<number>;
  changed: boolean;
  staticPrerender?: boolean;
  tempSuspended?: Set<number>;
  errored?: Set<number>;
  wasPending?: Set<number>;
  handledErrors?: Set<unknown>;
  togetherFallbackQueue?: { id: number; fallback: any }[];
  togetherFallbackQueued?: Set<number>;
  streaming?: boolean;
  streamPhase?: 'discover' | 'shell' | 'final';
  boundaryCache?: Map<number, SSRBoundaryCacheEntry>;
  boundaryListParents?: Map<number, any>;
  suspenseLists?: Map<number, any>;
  rootSuspenseLists?: any[];
  suspenseListCounter?: number;
  revealedBoundaries?: Set<number>;
  pendingEntries?: SSRPendingEntry[];
  prewarmFallbacks?: boolean;
  prewarmedBoundaries?: Set<number>;
  prewarmTraversal?: boolean;
  prewarming?: boolean;
  prewarmFallback?: (fallbackVNode: any, parent: any) => void;
  prewarmNested?: (children: any, parent: any) => void;
  prewarmError?: unknown;
  onError?: (
    error: unknown,
    errorInfo: { componentStack?: string }
  ) => string | void;
  abortHandled?: boolean;
  signal?: AbortSignal;
  abortedBeforeSuspend?: boolean;
  /** Document/root namespace requested by the caller (SVG/MathML/XML). */
  namespaceURI?: string;
  /** Chunk size used to slice progressive boundary updates before writing. */
  progressiveChunkSize?: number;
  /** Postponed boundary descriptors carried over from a previous prerender. */
  postponed?: PostponedState | null;
}

function isThenableValue(value: unknown): value is PromiseLike<unknown> {
  return (
    value != null &&
    (typeof value === 'object' || typeof value === 'function') &&
    typeof (value as any).then === 'function'
  );
}

function createSSRSuspenseState(): SSRSuspenseState {
  return {
    counter: 0,
    suspended: new Set(),
    changed: false,
    handledErrors: new Set(),
  };
}

const VOID_ELEMENTS = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'param',
  'source',
  'track',
  'wbr',
]);

const RAW_TEXT_ELEMENTS = new Set(['script', 'style', 'textarea', 'title']);

function findTagEnd(html: string, start: number): number {
  let quote = '';
  for (let i = start + 1; i < html.length; i++) {
    const ch = html[i];
    if (quote) {
      if (ch === quote) {
        quote = '';
      }
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === '>') {
      return i;
    }
  }
  return -1;
}

/**
 * Normalize Vue SSR markup into React 19 SSR markup:
 * - React strips Vue fragment markers and empty comment nodes.
 * - Void elements self-close (<img/>).
 * - Vue's adjacent text comment separators (<!-- -->) are preserved.
 */
function ensureDocumentRoot(html: string, includeDoctype: boolean): string {
  const lower = html.toLowerCase();
  if (!/^<html(?:\s|>)/.test(lower)) {
    return html;
  }
  let result = html;
  if (includeDoctype && !lower.startsWith('<!doctype html>')) {
    result = '<!DOCTYPE html>' + result;
  }
  const htmlIndex = result.toLowerCase().indexOf('<html');
  const htmlOpenEnd = findTagEnd(result, htmlIndex);
  if (htmlOpenEnd !== -1) {
    const afterHtmlOpen = result.slice(htmlOpenEnd + 1);
    if (!/^\s*<head(?:\s|>)/i.test(afterHtmlOpen)) {
      result =
        result.slice(0, htmlOpenEnd + 1) +
        '<head></head>' +
        result.slice(htmlOpenEnd + 1);
    }
  }
  return result;
}

const FORM_REPLAY_SCRIPT =
  'addEventListener("submit",function(a){if(a.defaultPrevented)return;' +
  'var b=a.target,d=a.submitter,c=b.action,e=d;' +
  'if(d){var f=d.getAttribute("formAction");null!=f&&(c=f,e=null)}' +
  'if(typeof c==="string"&&/^\s*javascript:/i.test(c)){a.preventDefault();' +
  'var data=new FormData(b,e||undefined);var doc=b.ownerDocument||b;' +
  '(doc.$$reactFormReplay=doc.$$reactFormReplay||[]).push([b,d,data])}});';

function injectFormReplayScript(html: string): string {
  if (!html.includes('javascript:throw')) {
    return html;
  }
  const script = `<script>${FORM_REPLAY_SCRIPT}</script>`;
  const bodyCloseIndex = html.lastIndexOf('</body>');
  if (bodyCloseIndex !== -1) {
    return html.slice(0, bodyCloseIndex) + script + html.slice(bodyCloseIndex);
  }
  return html + script;
}

export function finalizeServerHTML(
  html: string,
  stripTextSeparators = false,
  includeDocumentDoctype = stripTextSeparators,
  stripVueMarkers = stripTextSeparators
): string {
  if (!html) {
    return html;
  }
  let out = '';
  let i = 0;
  let lastWasText = false;
  const isStreamingOutput = stripVueMarkers && !stripTextSeparators;
  const lowerHtml = html.toLowerCase();
  while (i < html.length) {
    const lt = html.indexOf('<', i);
    if (lt === -1) {
      const tail = html.slice(i);
      out += tail;
      if (tail.length > 0) {
        lastWasText = true;
      }
      break;
    }
    const textChunk = html.slice(i, lt);
    out += textChunk;
    if (textChunk.length > 0) {
      lastWasText = true;
    }
    if (html.startsWith('<!--', lt)) {
      const end = html.indexOf('-->', lt + 4);
      if (end === -1) {
        out += html.slice(lt);
        break;
      }
      const comment = html.slice(lt, end + 3);
      if (comment === '<!--__vuact_text_sep__-->') {
        if (!stripTextSeparators) {
          out += '<!-- -->';
        }
        lastWasText = false;
      } else if (/^<!--\/?\$[IF]:\d+-->$/.test(comment)) {
        // Internal boundary cache markers used by the streaming renderer.
      } else if (
        (stripTextSeparators || stripVueMarkers) &&
        (comment === '<!---->' ||
          comment === '<!--[-->' ||
          comment === '<!--[!-->' ||
          comment === '<!--]-->')
      ) {
        // Static markup has no hydration step; drop Vue anchors to match
        // React's renderToStaticMarkup output.
      } else {
        if (
          (comment === '<!--/$-->' || /^<!--\/\$B:\d+-->$/.test(comment)) &&
          isStreamingOutput &&
          lastWasText
        ) {
          out += '<!-- -->';
        }
        // Preserve Vue fragment/comment anchors so client hydration can reuse
        // server markup. A root containing only comments is stripped below.
        out += comment;
        lastWasText = false;
      }
      i = end + 3;
      continue;
    }
    const gt = findTagEnd(html, lt);
    if (gt === -1) {
      out += html.slice(lt);
      break;
    }
    const tag = html.slice(lt, gt + 1);
    if (tag[1] !== '/' && tag[1] !== '!' && tag[1] !== '?') {
      const match = /^<([a-zA-Z][^\s/>]*)/.exec(tag);
      if (match) {
        const name = match[1].toLowerCase();
        const selfClosing = /\/>$/.test(tag);
        const styleNormalizedTag = tag.replace(
          /(\sstyle=")([^"]*)(")/g,
          (_match, prefix: string, value: string, suffix: string) =>
            prefix + (value.endsWith(';') ? value.slice(0, -1) : value) + suffix
        );
        out +=
          VOID_ELEMENTS.has(name) && !selfClosing
            ? styleNormalizedTag.slice(0, -1) + '/>'
            : styleNormalizedTag;
        i = gt + 1;
        lastWasText = false;
        if (RAW_TEXT_ELEMENTS.has(name) && !selfClosing) {
          const closeIndex = lowerHtml.indexOf('</' + name, i);
          if (closeIndex !== -1) {
            out += html.slice(i, closeIndex);
            i = closeIndex;
          }
        }
        continue;
      }
    }
    out += tag;
    lastWasText = false;
    i = gt + 1;
  }
  const trimmed = out.trim();
  if (
    trimmed === '' ||
    /^(?:<!---->|<!--\[!-->|<!--\[-->|<!--\]-->)+$/.test(trimmed)
  ) {
    return '';
  }
  return injectFormReplayScript(
    ensureDocumentRoot(out, includeDocumentDoctype)
  );
}

function createServerRoot(
  element: ReactNode,
  options?: ServerOptions,
  ssrSuspenseState?: SSRSuspenseState
) {
  const root = createRootNode(
    element,
    {
      isSSR: true,
      // @vue/server-renderer 不会走 rendererOptions，所以需要开启 transformVNodeProps
      transformVNodeProps: true,
      // Legacy renderToString/static markup keep metadata inline.
      asyncMode: false,
      __vuactVTId: 0,
      ...(ssrSuspenseState
        ? { __vuactSSRSuspenseState: ssrSuspenseState }
        : null),
    } as any,
    options?.identifierPrefix
  );
  const errors: unknown[] = [];
  const app = createApp({ render: () => root });
  app.config.errorHandler = (error) => {
    if (ssrSuspenseState?.handledErrors?.has(error)) {
      return;
    }
    if (
      ssrSuspenseState?.staticPrerender &&
      isThenableValue(error) &&
      ssrSuspenseState.pendingEntries
    ) {
      if (ssrSuspenseState.signal?.aborted) {
        ssrSuspenseState.abortedBeforeSuspend = true;
      }
      ssrSuspenseState.pendingEntries.push({
        thenable: error,
        boundaryId: -1,
        settled: false,
        rejected: false,
      });
      return;
    }
    errors.push(error);
  };
  const vnode = createVNode(app._component, app._props);
  vnode.appContext = app._context;
  return { app, vnode, errors };
}

function unrollSync(item: any, out: string[]) {
  if (typeof item === 'string') {
    out.push(item);
    return;
  }
  if (Array.isArray(item)) {
    for (const child of item) {
      unrollSync(child, out);
    }
    return;
  }
  if (item == null || typeof item === 'boolean') {
    return;
  }
  if (typeof item.then === 'function') {
    // A component suspended during a synchronous render. React's legacy
    // renderToString does not wait for Suspense boundaries; rendering stops
    // for this async branch.
    return;
  }
  if (item instanceof Uint8Array) {
    out.push(new TextDecoder().decode(item));
  }
}

function hasThenableChunk(item: unknown): boolean {
  if (Array.isArray(item)) {
    return item.some(hasThenableChunk);
  }
  return (
    !!item &&
    (typeof item === 'object' || typeof item === 'function') &&
    typeof (item as any).then === 'function'
  );
}

function renderServerSyncPass(
  element: ReactNode,
  options: ServerOptions | undefined,
  ssrSuspenseState: SSRSuspenseState
) {
  const { vnode, errors } = createServerRoot(
    element,
    options,
    ssrSuspenseState
  );
  const chunks: unknown[] = [];
  (ssrRenderVNode as any)(
    (item: unknown) => chunks.push(item),
    vnode,
    null,
    ''
  );
  if (errors.length > 0) {
    throw errors[0];
  }
  const out: string[] = [];
  unrollSync(chunks, out);
  return out.join('');
}

const MAX_SSR_SUSPENSE_PASSES = 8;

export function renderServerSync(
  element: ReactNode,
  options?: ServerOptions,
  staticMarkup = false
) {
  const state = createSSRSuspenseState();
  let html = '';
  for (let pass = 0; pass < MAX_SSR_SUSPENSE_PASSES; pass++) {
    state.counter = 0;
    state.changed = false;
    html = renderServerSyncPass(element, options, state);
    if (!state.changed) {
      break;
    }
  }
  return finalizeServerHTML(html, staticMarkup);
}

export async function renderServerAsync(
  element: ReactNode,
  options?: ServerOptions,
  staticMarkup = false
) {
  const state = createSSRSuspenseState();
  let html = '';
  for (let pass = 0; pass < MAX_SSR_SUSPENSE_PASSES; pass++) {
    state.counter = 0;
    state.changed = false;
    const { app, errors } = createServerRoot(element, options, state);
    html = await vRenderToString(app as any);
    await Promise.resolve();
    if (state.prewarmError !== undefined) {
      throw state.prewarmError;
    }
    if (errors.length > 0) {
      throw errors[0];
    }
    if (!state.changed) {
      break;
    }
  }
  return finalizeServerHTML(html, staticMarkup);
}

export interface StaticPrerenderOptions {
  signal?: AbortSignal;
  namespaceURI?: string;
  progressiveChunkSize?: number;
  /** Max Suspense resolution passes before the prerender bails out loudly. */
  maxSuspensePasses?: number;
  onError?: (
    error: unknown,
    errorInfo: { componentStack?: string }
  ) => string | void;
}

function getAbortReason(signal?: AbortSignal): unknown {
  if (signal && signal.reason !== undefined) {
    return signal.reason;
  }
  return new DOMException('The render was aborted.', 'AbortError');
}

function reportStaticPrerenderError(state: SSRSuspenseState, error: unknown) {
  if (typeof state.onError === 'function') {
    state.onError(error, { componentStack: '' });
  }
}

function waitForPendingAndAbort(
  entries: SSRPendingEntry[],
  signal?: AbortSignal
): Promise<'settled' | 'aborted'> {
  return new Promise((resolve) => {
    let done = false;
    const cleanup = () => {
      if (signal) {
        signal.removeEventListener('abort', onAbort);
      }
    };
    const finish = (result: 'settled' | 'aborted') => {
      if (done) {
        return;
      }
      done = true;
      cleanup();
      resolve(result);
    };
    const checkSettled = () => {
      if (entries.every((entry) => entry.settled)) {
        finish('settled');
      }
    };
    for (const entry of entries) {
      if (entry.thenable && typeof entry.thenable.then === 'function') {
        Promise.resolve(entry.thenable).then(
          () => {
            entry.settled = true;
            entry.rejected = false;
            checkSettled();
          },
          (reason) => {
            entry.settled = true;
            entry.rejected = true;
            entry.reason = reason;
            checkSettled();
          }
        );
      } else {
        entry.settled = true;
      }
    }
    const onAbort = () => {
      finish('aborted');
    };
    if (signal) {
      if (signal.aborted) {
        finish('aborted');
        return;
      }
      signal.addEventListener('abort', onAbort, { once: true });
    }
    checkSettled();
  });
}

function capturePrewarmChunks(chunks: unknown[], state: SSRSuspenseState) {
  for (const chunk of chunks) {
    if (Array.isArray(chunk)) {
      capturePrewarmChunks(chunk, state);
    } else if (chunk && typeof (chunk as any).then === 'function') {
      Promise.resolve(chunk as any).catch((error) => {
        if (state.prewarmError === undefined) {
          state.prewarmError = error;
        }
      });
    }
  }
}

export async function renderServerStaticPrerender(
  element: ReactNode,
  options?: ServerOptions,
  staticOptions?: StaticPrerenderOptions
): Promise<{ html: string; postponed: PostponedState }> {
  const signal = staticOptions?.signal;
  const maxPasses = staticOptions?.maxSuspensePasses ?? MAX_SSR_SUSPENSE_PASSES;
  const state = createSSRSuspenseState();
  state.staticPrerender = true;
  state.tempSuspended = new Set();
  state.errored = new Set();
  state.wasPending = new Set();
  state.pendingEntries = [];
  state.onError = staticOptions?.onError;
  state.signal = signal;
  state.namespaceURI = staticOptions?.namespaceURI;
  state.progressiveChunkSize = staticOptions?.progressiveChunkSize;

  const toPostponed = (entries: SSRPendingEntry[]): PostponedState => {
    const seen = new Set<number>();
    const boundaries: PostponedBoundary[] = [];
    for (const entry of entries) {
      if (entry.settled || entry.boundaryId < 0 || seen.has(entry.boundaryId)) {
        continue;
      }
      seen.add(entry.boundaryId);
      boundaries.push({
        boundaryId: entry.boundaryId,
        status: entry.rejected ? 'rejected' : 'pending',
      });
    }
    return { version: 1, boundaries };
  };
  state.prewarmFallbacks = true;
  state.prewarmedBoundaries = new Set();
  state.prewarmFallback = (fallbackVNode: any, parent: any) => {
    const chunks: unknown[] = [];
    const previousPrewarming = state.prewarming;
    state.prewarming = true;
    try {
      (ssrRenderVNode as any)(
        (item: unknown) => chunks.push(item),
        fallbackVNode,
        parent,
        ''
      );
    } finally {
      state.prewarming = previousPrewarming;
    }
    capturePrewarmChunks(chunks, state);
  };
  state.prewarmNested = (children: any, parent: any) => {
    const renderSuspenseNode = (node: any) => {
      if (Array.isArray(node)) {
        for (const child of node) {
          renderSuspenseNode(child);
        }
        return;
      }
      if (!node || typeof node !== 'object') {
        return;
      }
      if (node.__vuactSuspense) {
        const chunks: unknown[] = [];
        const previousPrewarming = state.prewarming;
        state.prewarming = true;
        try {
          (ssrRenderVNode as any)(
            (item: unknown) => chunks.push(item),
            node,
            parent,
            ''
          );
        } finally {
          state.prewarming = previousPrewarming;
        }
        capturePrewarmChunks(chunks, state);
        return;
      }
      const nodeChildren = node.children;
      if (Array.isArray(nodeChildren)) {
        renderSuspenseNode(nodeChildren);
      } else if (
        nodeChildren &&
        typeof nodeChildren === 'object' &&
        typeof nodeChildren.default === 'function'
      ) {
        let renderedChildren: unknown;
        try {
          renderedChildren = nodeChildren.default();
        } catch {
          return;
        }
        renderSuspenseNode(renderedChildren);
      }
    };
    renderSuspenseNode(children);
  };

  if (signal?.aborted) {
    const reason = getAbortReason(signal);
    reportStaticPrerenderError(state, reason);
    return { html: '', postponed: { version: 1, boundaries: [] } };
  }

  let html = '';
  for (let pass = 0; pass < maxPasses; pass++) {
    state.counter = 0;
    state.changed = false;
    state.pendingEntries = [];
    const { app, errors } = createServerRoot(element, options, state);
    html = await vRenderToString(app as any);
    await Promise.resolve();
    if (state.prewarmError !== undefined) {
      throw state.prewarmError;
    }
    if (errors.length > 0) {
      throw errors[0];
    }
    const pending = state.pendingEntries;
    if (signal?.aborted && !state.abortHandled) {
      if (pending.length === 0 || state.abortedBeforeSuspend) {
        const reason = getAbortReason(signal);
        reportStaticPrerenderError(state, reason);
        return { html: '', postponed: toPostponed(pending) };
      }
    }
    if (pending.length === 0) {
      if (state.changed) {
        continue;
      }
      break;
    }

    const pendingBoundaryIds: number[] = [];
    for (const entry of pending) {
      if (
        entry.boundaryId >= 0 &&
        !pendingBoundaryIds.includes(entry.boundaryId)
      ) {
        pendingBoundaryIds.push(entry.boundaryId);
      }
    }

    // Render the fallback shell once to surface errors thrown from fallback
    // before waiting on the suspended content.
    if (pendingBoundaryIds.length > 0) {
      for (const id of pendingBoundaryIds) {
        state.tempSuspended!.add(id);
      }
      state.counter = 0;
      state.changed = false;
      state.pendingEntries = [];
      const probe = createServerRoot(element, options, state);
      await vRenderToString(probe.app as any);
      await Promise.resolve();
      if (state.prewarmError !== undefined) {
        throw state.prewarmError;
      }
      if (probe.errors.length > 0) {
        throw probe.errors[0];
      }
    }

    const waitResult = await waitForPendingAndAbort(pending, signal);
    if (waitResult === 'aborted') {
      state.abortHandled = true;
      const abortReason = getAbortReason(signal);
      // Let other abort listeners reject their pending work before we decide
      // which reason to report for each boundary.
      await Promise.resolve();
      await Promise.resolve();

      const rootEntries = pending.filter((entry) => entry.boundaryId < 0);
      if (rootEntries.length > 0) {
        reportStaticPrerenderError(state, abortReason);
        return { html: '', postponed: toPostponed(pending) };
      }

      const entriesByBoundary = new Map<number, SSRPendingEntry[]>();
      for (const entry of pending) {
        if (entry.boundaryId < 0) {
          continue;
        }
        const list = entriesByBoundary.get(entry.boundaryId) || [];
        list.push(entry);
        entriesByBoundary.set(entry.boundaryId, list);
      }
      for (const [id, entries] of entriesByBoundary) {
        const rejectedEntry = entries.find((entry) => entry.rejected);
        reportStaticPrerenderError(
          state,
          rejectedEntry ? rejectedEntry.reason : abortReason
        );
        state.suspended.add(id);
        state.tempSuspended!.delete(id);
        state.errored!.delete(id);
      }

      state.counter = 0;
      state.changed = false;
      state.pendingEntries = [];
      const fallbackPass = createServerRoot(element, options, state);
      html = await vRenderToString(fallbackPass.app as any);
      await Promise.resolve();
      if (state.prewarmError !== undefined) {
        throw state.prewarmError;
      }
      if (fallbackPass.errors.length > 0) {
        throw fallbackPass.errors[0];
      }
      return {
        html: finalizeServerHTML(html, true),
        postponed: toPostponed(pending),
      };
    }

    for (const id of pendingBoundaryIds) {
      state.tempSuspended!.delete(id);
    }

    let needsRerender = false;
    const reportedErrorBoundaries = new Set<number>();
    for (const entry of pending) {
      if (!entry.rejected) {
        needsRerender = true;
        continue;
      }
      if (entry.boundaryId < 0) {
        throw entry.reason;
      }
      const id = entry.boundaryId;
      if (!state.errored!.has(id) && !reportedErrorBoundaries.has(id)) {
        reportedErrorBoundaries.add(id);
        state.errored!.add(id);
        reportStaticPrerenderError(state, entry.reason);
      }
      needsRerender = true;
    }
    if (needsRerender) {
      continue;
    }
  }
  // The Suspense boundary never settled within the configured pass budget.
  // Surface this loudly instead of silently emitting incomplete markup.
  const unresolved = state.pendingEntries || [];
  if (unresolved.some((entry) => !entry.settled)) {
    const limitError = new Error(
      `Exceeded max ${maxPasses} SSR Suspense passes while prerendering; markup is incomplete.`
    );
    reportStaticPrerenderError(state, limitError);
    throw limitError;
  }
  return {
    html: finalizeServerHTML(html, true),
    postponed: toPostponed(unresolved),
  };
}

export interface ServerStreamOptions {
  identifierPrefix?: string;
  namespaceURI?: string;
  progressiveChunkSize?: number;
  signal?: AbortSignal;
  /** Postponed boundary descriptors carried over from a previous prerender (resume). */
  postponed?: PostponedState | null;
  onUpdate?: (updateHTML: string) => void;
  onError?: (
    error: unknown,
    errorInfo: { componentStack?: string }
  ) => string | void;
}

/** A suspended boundary captured while prerendering; serializable for resume. */
export interface PostponedBoundary {
  boundaryId: number;
  status: 'pending' | 'rejected';
}

/**
 * Serializable description of the boundaries that were still suspended when
 * prerendering finished. `resumeAndPrerender` / `resumeToPipeableStream` take
 * this shape to continue rendering those boundaries.
 */
export interface PostponedState {
  version: 1;
  boundaries: PostponedBoundary[];
}

export interface StreamBoundaryUpdate {
  id: number;
  html: string;
}

const STREAM_REVEAL_RUNTIME =
  '$RC=function(b,s){' +
  'var t=document.getElementById(b),c=document.getElementById(s);' +
  'if(!t||!c)return;' +
  'var p=t.nextSibling,d=0;' +
  'while(p){' +
  'if(p.nodeType===8){' +
  "if(p.data==='/$'){if(d===0)break;d--}" +
  "else if(p.data.indexOf('$?B:')===0)d++" +
  '}p=p.nextSibling}' +
  'if(!p)return;' +
  'var parent=p.parentNode,n=t.nextSibling,falls=[];' +
  'while(n&&n!==p){falls.push(n);n=n.nextSibling}' +
  'var swap=function(){' +
  'var x=t.nextSibling;' +
  'while(x&&x!==p){var nx=x.nextSibling;parent.removeChild(x);x=nx}' +
  'while(c.firstChild)parent.insertBefore(c.firstChild,p);' +
  'parent.removeChild(p);parent.removeChild(t);' +
  'if(c.parentNode)c.parentNode.removeChild(c);' +
  "var st=t.previousSibling;if(st&&st.nodeType===8)st.data='$'" +
  '};' +
  'var uid=0;' +
  'var apply=function(root,mode){' +
  'if(!root)return;' +
  'var els=[];if(root.nodeType===1)els.push(root);' +
  "if(root.querySelectorAll){var q=root.querySelectorAll('*');for(var i=0;i<q.length;i++)els.push(q[i])}" +
  'for(var j=0;j<els.length;j++){' +
  'var el=els[j],cls=null;' +
  "if(mode==='exit'){cls=el.getAttribute('vt-exit')||el.getAttribute('vt-parent-exit')}" +
  "else{cls=el.getAttribute('vt-enter')||el.getAttribute('vt-parent-enter')}" +
  "if(cls&&cls!=='none'&&el.style){" +
  "var nm=el.getAttribute('vt-name')||('_R_vt_'+(++uid)+'_');" +
  'el.style.viewTransitionName=nm;el.style.viewTransitionClass=cls' +
  '}' +
  '}' +
  '};' +
  "if(typeof document.startViewTransition==='function'){" +
  "for(var k=0;k<falls.length;k++)apply(falls[k],'exit');" +
  "apply(c,'enter');" +
  'try{document.startViewTransition(function(){swap()})}catch(e){swap()}' +
  '}else{swap()}' +
  '};';

export function buildStreamingUpdateHTML(
  updates: StreamBoundaryUpdate[]
): string {
  if (updates.length === 0) {
    return '';
  }
  let out = `<script>${STREAM_REVEAL_RUNTIME}</script>`;
  for (const update of updates) {
    out +=
      `<div hidden id="S:${update.id}">${update.html}</div>` +
      `<script>$RC("B:${update.id}","S:${update.id}")</script>`;
  }
  return out;
}

type SuspenseListMarkerToken =
  | { type: 'text'; value: string }
  | { type: 'open'; id: number; index: number }
  | { type: 'close'; id: number; index: number };

type SuspenseListMarkerNode =
  | { type: 'text'; value: string }
  | {
      type: 'item';
      id: number;
      index: number;
      children: SuspenseListMarkerNode[];
    };

function tokenizeSuspenseListMarkers(html: string): SuspenseListMarkerToken[] {
  const tokens: SuspenseListMarkerToken[] = [];
  const regex = /<!--(\/)?\$SL:(\d+):(\d+)-->/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', value: html.slice(lastIndex, match.index) });
    }
    tokens.push(
      match[1]
        ? { type: 'close', id: Number(match[2]), index: Number(match[3]) }
        : { type: 'open', id: Number(match[2]), index: Number(match[3]) }
    );
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < html.length) {
    tokens.push({ type: 'text', value: html.slice(lastIndex) });
  }
  return tokens;
}

function reorderSuspenseListMarkerNodes(
  nodes: SuspenseListMarkerNode[]
): SuspenseListMarkerNode[] {
  const result: SuspenseListMarkerNode[] = [];
  let index = 0;
  while (index < nodes.length) {
    const node = nodes[index];
    if (node.type !== 'item') {
      result.push(node);
      index++;
      continue;
    }
    const listId = node.id;
    const group: Extract<SuspenseListMarkerNode, { type: 'item' }>[] = [];
    while (
      index < nodes.length &&
      nodes[index].type === 'item' &&
      (nodes[index] as any).id === listId
    ) {
      group.push(nodes[index] as any);
      index++;
    }
    group.sort((a, b) => b.index - a.index);
    result.push(...group);
  }
  return result;
}

function parseSuspenseListMarkerNodes(
  tokens: SuspenseListMarkerToken[],
  cursor: { index: number },
  stop?: { id: number; index: number }
): SuspenseListMarkerNode[] {
  const nodes: SuspenseListMarkerNode[] = [];
  while (cursor.index < tokens.length) {
    const token = tokens[cursor.index++];
    if (token.type === 'text') {
      nodes.push(token);
    } else if (token.type === 'close') {
      if (stop && token.id === stop.id && token.index === stop.index) {
        return nodes;
      }
    } else {
      const children = parseSuspenseListMarkerNodes(tokens, cursor, {
        id: token.id,
        index: token.index,
      });
      nodes.push({
        type: 'item',
        id: token.id,
        index: token.index,
        children: reorderSuspenseListMarkerNodes(children),
      });
    }
  }
  return nodes;
}

function serializeSuspenseListMarkerNodes(
  nodes: SuspenseListMarkerNode[]
): string {
  let result = '';
  for (const node of nodes) {
    if (node.type === 'text') {
      result += node.value;
    } else {
      result += serializeSuspenseListMarkerNodes(node.children);
    }
  }
  return result;
}

function reorderSuspenseListMarkers(html: string): string {
  if (!html.includes('<!--$SL:')) {
    return html;
  }
  const tokens = tokenizeSuspenseListMarkers(html);
  const nodes = parseSuspenseListMarkerNodes(tokens, { index: 0 });
  return serializeSuspenseListMarkerNodes(
    reorderSuspenseListMarkerNodes(nodes)
  );
}

function stripSuspenseListLoggingMarkers(html: string): string {
  if (!html.includes('<!--$L:')) {
    return html;
  }
  return html.replace(/<!--\$L:\d+-->[\s\S]*?<!--\/\$L:\d+-->/g, '');
}

function stripInternalStreamingMarkers(html: string): string {
  return html.replace(/<!--\/?\$[IF]:\d+-->/g, '');
}

function normalizeCapturedFragment(html: string): string {
  return finalizeServerHTML(
    stripInternalStreamingMarkers(html),
    false,
    true,
    true
  );
}

function computeRevealedBoundaries(state: any): Set<number> {
  const revealed = new Set<number>();
  const cache: Map<number, SSRBoundaryCacheEntry> =
    state.boundaryCache || new Map();
  const listByBoundary: Map<number, any> =
    state.boundaryListParents || new Map();
  const isSettled = (id: number) => {
    const entry = cache.get(id);
    return !!entry && entry.status !== 'pending';
  };
  const isResolved = (id: number) => cache.get(id)?.status === 'resolved';
  const listAllSettled = (list: any): boolean =>
    list.items.every((item: any) =>
      item.kind === 'boundary' ? isSettled(item.id) : listAllSettled(item.list)
    );
  const addBoundary = (id: number) => {
    if (isResolved(id)) {
      revealed.add(id);
    }
  };
  const includeItem = (item: any) => {
    if (item.kind === 'boundary') {
      addBoundary(item.id);
    } else {
      collectList(item.list);
    }
  };
  const collectList = (list: any) => {
    const order = list.revealOrder || 'forwards';
    if (order === 'independent') {
      for (const item of list.items) {
        includeItem(item);
      }
      return;
    }
    if (order === 'together') {
      if (!listAllSettled(list)) {
        return;
      }
      for (const item of list.items) {
        includeItem(item);
      }
      return;
    }
    const itemSettled = (item: any) =>
      item.kind === 'boundary' ? isSettled(item.id) : listAllSettled(item.list);
    if (order === 'forwards') {
      for (const item of list.items) {
        if (!itemSettled(item)) {
          break;
        }
        includeItem(item);
      }
    } else {
      for (let i = 0; i < list.items.length; i++) {
        const item = list.items[i];
        if (!itemSettled(item)) {
          break;
        }
        includeItem(item);
      }
    }
  };

  for (const id of cache.keys()) {
    if (!listByBoundary.has(id) && isResolved(id)) {
      revealed.add(id);
    }
  }
  for (const list of state.rootSuspenseLists || []) {
    collectList(list);
  }
  return revealed;
}

export interface ServerStreamSession {
  shell: Promise<string>;
  final: Promise<string>;
  cancel: () => void;
  cancelSilently: () => void;
  abort: (reason?: unknown) => void;
}

export function createServerStreamSession(
  element: ReactNode,
  options: ServerStreamOptions = {}
): ServerStreamSession {
  let resolveShell!: (html: string) => void;
  let rejectShell!: (error: unknown) => void;
  let resolveFinal!: (html: string) => void;
  let rejectFinal!: (error: unknown) => void;
  const shell = new Promise<string>((resolve, reject) => {
    resolveShell = resolve;
    rejectShell = reject;
  });
  const final = new Promise<string>((resolve, reject) => {
    resolveFinal = resolve;
    rejectFinal = reject;
  });
  final.catch(() => {});

  const state = createSSRSuspenseState();
  state.staticPrerender = true;
  state.tempSuspended = new Set();
  state.errored = new Set();
  state.wasPending = new Set();
  state.streaming = true;
  state.pendingEntries = [];
  state.boundaryCache = new Map();
  state.boundaryListParents = new Map();
  state.suspenseLists = new Map();
  state.rootSuspenseLists = [];
  state.revealedBoundaries = new Set();
  state.onError = options.onError;
  state.namespaceURI = options.namespaceURI;
  state.progressiveChunkSize = options.progressiveChunkSize;
  state.postponed = options.postponed;

  const abortListeners = new Set<() => void>();
  const cancelSignal = {
    aborted: false,
    reason: undefined as unknown,
    addEventListener(type: string, listener: () => void) {
      if (type === 'abort') {
        abortListeners.add(listener);
      }
    },
    removeEventListener(type: string, listener: () => void) {
      if (type === 'abort') {
        abortListeners.delete(listener);
      }
    },
    abort(reason: unknown) {
      if (cancelSignal.aborted) {
        return;
      }
      cancelSignal.aborted = true;
      cancelSignal.reason = reason;
      for (const listener of Array.from(abortListeners)) {
        listener();
      }
      abortListeners.clear();
    },
  };
  const userSignal = options.signal;
  const userAbortListener = () => {
    cancelSignal.abort(userSignal!.reason);
  };
  if (userSignal) {
    if (userSignal.aborted) {
      cancelSignal.abort(userSignal.reason);
    } else {
      userSignal.addEventListener('abort', userAbortListener, { once: true });
    }
  }
  // Detach the caller's signal listener once the session reaches a terminal
  // state so the abort handler does not linger after the stream finished.
  const detachUserSignal = () => {
    if (userSignal) {
      userSignal.removeEventListener('abort', userAbortListener);
    }
  };
  const signal = cancelSignal as unknown as AbortSignal;
  state.signal = signal;

  // progressiveChunkSize slices progressive boundary updates into bounded
  // chunks before they are handed to the consumer's onUpdate callback. A
  // non-positive value leaves updates intact (default behavior).
  const progressiveChunkSize =
    options.progressiveChunkSize && options.progressiveChunkSize > 0
      ? Math.floor(options.progressiveChunkSize)
      : 0;
  const emitChunked = (html: string) => {
    if (typeof options.onUpdate !== 'function') {
      return;
    }
    if (progressiveChunkSize === 0) {
      options.onUpdate(html);
      return;
    }
    for (let i = 0; i < html.length; i += progressiveChunkSize) {
      options.onUpdate(html.slice(i, i + progressiveChunkSize));
    }
  };

  let shellResolved = false;
  let finalResolved = false;
  let canceled = false;
  let shellHTML = '';
  let fatalReported = false;
  let settlementVersion = 0;
  const settlementListeners = new Set<() => void>();
  const emittedBoundaries = new Set<number>();
  let latestRootEntries: SSRPendingEntry[] = [];

  const notifyError = (error: unknown) => {
    if (typeof options.onError === 'function') {
      options.onError(error, { componentStack: '' });
    }
  };
  const resolveShellOnce = (html: string) => {
    if (!shellResolved) {
      shellResolved = true;
      shellHTML = html;
      resolveShell(html);
    }
  };
  const resolveFinalOnce = (html: string) => {
    if (!finalResolved) {
      finalResolved = true;
      detachUserSignal();
      resolveFinal(html);
    }
  };
  const rejectFinalOnce = (error: unknown) => {
    if (!finalResolved) {
      finalResolved = true;
      detachUserSignal();
      rejectFinal(error);
    }
  };

  const cancel = () => {
    if (canceled || finalResolved) {
      return;
    }
    canceled = true;
    const cancelError = new Error(
      'The render was aborted by the server without a reason.'
    );
    notifyError(cancelError);
    cancelSignal.abort(cancelError);
    resolveFinalOnce(shellHTML);
  };
  const cancelSilently = () => {
    if (canceled || finalResolved) {
      return;
    }
    canceled = true;
    cancelSignal.abort(
      new Error('The render was aborted by the server without a reason.')
    );
    resolveFinalOnce(shellHTML);
  };
  const abort = (reason?: unknown) => {
    if (canceled || finalResolved || cancelSignal.aborted) {
      return;
    }
    detachUserSignal();
    cancelSignal.abort(reason);
  };

  // `namespaceURI` used to be plumbed into the streaming session but never
  // consumed; apply it to the shell/final document HTML here (same helper the
  // static prerender path uses) so <html>/<svg> roots get their xmlns.
  const finalizeStreamHTML = (html: string) =>
    applyNamespaceURI(
      finalizeServerHTML(
        stripSuspenseListLoggingMarkers(html),
        false,
        true,
        true
      ),
      state.namespaceURI
    );

  const notifySettlement = () => {
    settlementVersion++;
    for (const listener of Array.from(settlementListeners)) {
      listener();
    }
  };

  const watchPendingEntry = (entry: SSRPendingEntry) => {
    if ((entry as any).__vuactWatched) {
      return;
    }
    (entry as any).__vuactWatched = true;
    const onFulfilled = () => {
      if (entry.settled) {
        return;
      }
      entry.settled = true;
      entry.rejected = false;
      const cacheEntry =
        entry.boundaryId >= 0
          ? state.boundaryCache!.get(entry.boundaryId)
          : undefined;
      if (
        cacheEntry?.status === 'pending' &&
        cacheEntry.pending &&
        cacheEntry.pending.length > 0 &&
        cacheEntry.pending.every((item) => item.settled)
      ) {
        cacheEntry.retry = true;
      }
      notifySettlement();
    };
    const onRejected = (reason: unknown) => {
      if (entry.settled) {
        return;
      }
      entry.settled = true;
      entry.rejected = true;
      entry.reason = reason;
      const cacheEntry =
        entry.boundaryId >= 0
          ? state.boundaryCache!.get(entry.boundaryId)
          : undefined;
      if (
        cacheEntry?.status === 'pending' &&
        cacheEntry.pending &&
        cacheEntry.pending.length > 0 &&
        cacheEntry.pending.every((item) => item.settled)
      ) {
        cacheEntry.retry = true;
      }
      notifySettlement();
    };
    if (entry.thenable && typeof (entry.thenable as any).then === 'function') {
      Promise.resolve(entry.thenable).then(onFulfilled, onRejected);
    } else {
      onFulfilled();
    }
  };

  const captureMarkedSegments = (raw: string) => {
    const cache = state.boundaryCache!;
    const failedIds = new Set<number>();
    for (const entry of state.pendingEntries || []) {
      if (entry.boundaryId >= 0) {
        failedIds.add(entry.boundaryId);
      }
    }
    for (const id of state.errored || []) {
      failedIds.add(id);
    }
    const contentRegex = /<!--\$I:(\d+)-->([\s\S]*?)<!--\/\$I:\1-->/g;
    let match: RegExpExecArray | null;
    while ((match = contentRegex.exec(raw)) !== null) {
      const id = Number(match[1]);
      if (failedIds.has(id)) {
        continue;
      }
      const html = match[2];
      let hasPendingNested = false;
      for (const failedId of failedIds) {
        if (failedId !== id && html.includes(`<!--$I:${failedId}-->`)) {
          hasPendingNested = true;
          break;
        }
      }
      if (hasPendingNested) {
        continue;
      }
      const previous = cache.get(id) || { status: 'pending' as const };
      cache.set(id, {
        ...previous,
        status: 'resolved',
        html: normalizeCapturedFragment(match[2]),
        retry: false,
        pending: undefined,
      });
    }
    const fallbackRegex = /<!--\$F:(\d+)-->([\s\S]*?)<!--\/\$F:\1-->/g;
    while ((match = fallbackRegex.exec(raw)) !== null) {
      const id = Number(match[1]);
      const previous = cache.get(id) || { status: 'pending' as const };
      cache.set(id, {
        ...previous,
        fallbackHtml: normalizeCapturedFragment(match[2]),
      });
    }
  };

  const syncDiscoveryResults = (currentPending: SSRPendingEntry[]) => {
    const cache = state.boundaryCache!;
    for (const id of state.errored || []) {
      const previous = cache.get(id);
      if (previous?.status !== 'resolved') {
        cache.set(id, {
          ...(previous || { status: 'errored' as const }),
          status: 'errored',
          pending: undefined,
          retry: false,
        });
      }
    }
    const grouped = new Map<number, SSRPendingEntry[]>();
    for (const entry of currentPending) {
      if (entry.boundaryId < 0) {
        continue;
      }
      const list = grouped.get(entry.boundaryId) || [];
      list.push(entry);
      grouped.set(entry.boundaryId, list);
    }
    for (const [id, entries] of grouped) {
      const previous = cache.get(id);
      if (previous?.status === 'resolved' || previous?.status === 'errored') {
        continue;
      }
      cache.set(id, {
        ...(previous || {}),
        status: 'pending',
        pending: entries,
        retry: false,
      });
      for (const entry of entries) {
        watchPendingEntry(entry);
      }
    }
  };

  const preparePass = (phase: 'discover' | 'shell' | 'final') => {
    state.counter = 0;
    state.changed = false;
    state.pendingEntries = [];
    state.suspenseListCounter = 0;
    state.suspenseLists = new Map();
    state.rootSuspenseLists = [];
    state.boundaryListParents = new Map();
    state.togetherFallbackQueue = [];
    state.togetherFallbackQueued = new Set();
    if (phase === 'discover') {
      state.tempSuspended?.clear();
    }
    state.streamPhase = phase;
  };

  const runDiscovery = async () => {
    preparePass('discover');
    const { app, errors } = createServerRoot(element, options, state);
    const raw = await vRenderToString(app as any);
    await Promise.resolve();
    captureMarkedSegments(raw);
    const currentPending = state.pendingEntries || [];
    syncDiscoveryResults(currentPending);
    latestRootEntries = currentPending.filter((entry) => entry.boundaryId < 0);
    return { raw, errors, pending: currentPending };
  };

  const runOutput = async (phase: 'shell' | 'final') => {
    preparePass(phase);
    if (state.tempSuspended) {
      state.tempSuspended.clear();
      for (const [id, entry] of state.boundaryCache || []) {
        if (
          entry.status === 'pending' ||
          entry.status === 'errored' ||
          !state.revealedBoundaries?.has(id)
        ) {
          state.tempSuspended.add(id);
        }
      }
    }
    const { app, errors } = createServerRoot(element, options, state);
    const raw = reorderSuspenseListMarkers(await vRenderToString(app as any));
    await Promise.resolve();
    captureMarkedSegments(raw);
    return { raw, errors };
  };

  const renderSyncRaw = (
    phase: 'discover' | 'shell'
  ): { raw: string; errors: unknown[]; hasAsyncChunks: boolean } | null => {
    preparePass(phase);
    if (phase === 'shell' && state.tempSuspended) {
      state.tempSuspended.clear();
      for (const [id, entry] of state.boundaryCache || []) {
        if (
          entry.status === 'pending' ||
          entry.status === 'errored' ||
          !state.revealedBoundaries?.has(id)
        ) {
          state.tempSuspended.add(id);
        }
      }
    }
    const { vnode, errors } = createServerRoot(element, options, state);
    const chunks: unknown[] = [];
    (ssrRenderVNode as any)(
      (item: unknown) => chunks.push(item),
      vnode,
      null,
      ''
    );
    if (hasThenableChunk(chunks)) {
      return {
        raw: '',
        errors,
        hasAsyncChunks: true,
      };
    }
    const out: string[] = [];
    unrollSync(chunks, out);
    const raw = reorderSuspenseListMarkers(out.join(''));
    captureMarkedSegments(raw);
    return { raw, errors, hasAsyncChunks: false };
  };

  const runDiscoverySync = () => {
    const result = renderSyncRaw('discover');
    if (!result || result.hasAsyncChunks) {
      return {
        raw: result?.raw || '',
        errors: result?.errors || [],
        pending: state.pendingEntries || [],
        hasAsyncChunks: true,
      };
    }
    const currentPending = state.pendingEntries || [];
    syncDiscoveryResults(currentPending);
    latestRootEntries = currentPending.filter((entry) => entry.boundaryId < 0);
    return {
      raw: result.raw,
      errors: result.errors,
      pending: currentPending,
      hasAsyncChunks: false,
    };
  };

  const runOutputSync = (phase: 'shell') => {
    const result = renderSyncRaw(phase);
    if (!result || result.hasAsyncChunks) {
      return {
        raw: result?.raw || '',
        errors: result?.errors || [],
        hasAsyncChunks: true,
      };
    }
    return result;
  };

  const emitUpdates = (revealed: Set<number>) => {
    if (!shellResolved || finalResolved) {
      return;
    }
    const cache = state.boundaryCache!;
    const updates: StreamBoundaryUpdate[] = [];
    for (const id of revealed) {
      if (emittedBoundaries.has(id)) {
        continue;
      }
      const entry = cache.get(id);
      if (entry?.status === 'resolved' && entry.html !== undefined) {
        emittedBoundaries.add(id);
        updates.push({ id, html: entry.html });
      }
    }
    if (updates.length > 0) {
      emitChunked(buildStreamingUpdateHTML(updates));
    }
  };

  const collectUnsettledEntries = () => {
    const entries: SSRPendingEntry[] = [];
    for (const cacheEntry of state.boundaryCache!.values()) {
      if (cacheEntry.status !== 'pending' || !cacheEntry.pending) {
        continue;
      }
      for (const entry of cacheEntry.pending) {
        if (!entry.settled) {
          entries.push(entry);
        }
      }
    }
    for (const entry of latestRootEntries) {
      if (!entry.settled) {
        entries.push(entry);
      }
    }
    return entries;
  };

  const hasReadyWork = () => {
    if (latestRootEntries.some((entry) => entry.settled)) {
      return true;
    }
    for (const cacheEntry of state.boundaryCache!.values()) {
      if (cacheEntry.status === 'pending' && cacheEntry.retry) {
        return true;
      }
    }
    return false;
  };

  const waitForNextSettlement = (): Promise<'settled' | 'aborted'> =>
    new Promise((resolve) => {
      let done = false;
      const cleanup = () => {
        settlementListeners.delete(onSettled);
        signal.removeEventListener('abort', onAbort);
      };
      const finish = (result: 'settled' | 'aborted') => {
        if (done) {
          return;
        }
        done = true;
        cleanup();
        resolve(result);
      };
      const onSettled = () => {
        finish('settled');
      };
      const onAbort = () => {
        finish('aborted');
      };
      if (signal.aborted) {
        finish('aborted');
        return;
      }
      settlementListeners.add(onSettled);
      signal.addEventListener('abort', onAbort, { once: true });
      if (hasReadyWork()) {
        finish('settled');
      }
    });

  const handleAbort = async () => {
    state.abortHandled = true;
    const abortReason = getAbortReason(signal);
    await Promise.resolve();
    await Promise.resolve();
    if (canceled) {
      return 'canceled' as const;
    }
    const unresolved: SSRPendingEntry[] = [];
    for (const cacheEntry of state.boundaryCache!.values()) {
      if (cacheEntry.status !== 'pending' || !cacheEntry.pending) {
        continue;
      }
      for (const entry of cacheEntry.pending) {
        if (!entry.settled) {
          unresolved.push(entry);
        }
      }
    }
    for (const entry of latestRootEntries) {
      if (!entry.settled) {
        unresolved.push(entry);
      }
    }
    const rootEntries = unresolved.filter((entry) => entry.boundaryId < 0);
    const hasRootPending = rootEntries.length > 0;
    // Root-level pending entries are reported once each.
    for (const entry of rootEntries) {
      notifyError(entry.rejected ? entry.reason : abortReason);
    }
    // Aggregate boundary entries by boundaryId so a suspended boundary with
    // several pending thenables surfaces only one onError callback.
    const byBoundary = new Map<number, SSRPendingEntry[]>();
    for (const entry of unresolved) {
      if (entry.boundaryId < 0) {
        continue;
      }
      const list = byBoundary.get(entry.boundaryId) || [];
      list.push(entry);
      byBoundary.set(entry.boundaryId, list);
    }
    for (const [id, entries] of byBoundary) {
      const rejectedEntry = entries.find((entry) => entry.rejected);
      notifyError(rejectedEntry ? rejectedEntry.reason : abortReason);
      state.suspended.add(id);
      const cacheEntry = state.boundaryCache!.get(id);
      if (cacheEntry?.status === 'pending') {
        cacheEntry.status = 'errored';
        cacheEntry.pending = undefined;
        cacheEntry.retry = false;
      }
    }
    if (hasRootPending) {
      fatalReported = true;
      throw abortReason;
    }
    if (!shellResolved) {
      const shellPass = await runOutput('shell');
      if (!canceled && shellPass.errors.length > 0) {
        throw shellPass.errors[0];
      }
      const html = finalizeStreamHTML(shellPass.raw);
      resolveShellOnce(html);
      resolveFinalOnce(html);
    } else {
      resolveFinalOnce(shellHTML);
    }
    return 'done' as const;
  };

  let queuedDiscovery: {
    raw: string;
    errors: unknown[];
    pending: SSRPendingEntry[];
    hasAsyncChunks: boolean;
  } | null = null;
  try {
    const initialDiscovery = runDiscoverySync();
    queuedDiscovery = initialDiscovery;
    if (
      !signal.aborted &&
      !initialDiscovery.hasAsyncChunks &&
      initialDiscovery.errors.length === 0 &&
      initialDiscovery.pending.length === 0
    ) {
      if (
        state.boundaryCache!.size === 0 &&
        (state.rootSuspenseLists?.length || 0) === 0
      ) {
        const html = finalizeStreamHTML(initialDiscovery.raw);
        resolveShellOnce(html);
        resolveFinalOnce(html);
        queuedDiscovery = null;
      } else {
        const revealed = computeRevealedBoundaries(state);
        state.revealedBoundaries = revealed;
        const shellPass = runOutputSync('shell');
        if (
          !signal.aborted &&
          !shellPass.hasAsyncChunks &&
          shellPass.errors.length === 0 &&
          (state.pendingEntries?.length || 0) === 0
        ) {
          const html = finalizeStreamHTML(shellPass.raw);
          resolveShellOnce(html);
          resolveFinalOnce(html);
          queuedDiscovery = null;
        }
      }
    }
  } catch (error) {
    queuedDiscovery = null;
    if (!shellResolved) {
      rejectShell(error);
    }
    rejectFinalOnce(error);
  }

  Promise.resolve().then(async () => {
    try {
      if (canceled || finalResolved) {
        return;
      }
      if (signal.aborted) {
        const reason = getAbortReason(signal);
        notifyError(reason);
        fatalReported = true;
        throw reason;
      }
      let forceDiscovery = true;
      let lastDiscovery: { raw: string; errors: unknown[] } | null = null;
      let safety = 0;
      while (safety++ < 1000) {
        if (canceled) {
          return;
        }
        if (signal.aborted && !state.abortHandled) {
          const abortResult = await handleAbort();
          if (abortResult === 'done' || abortResult === 'canceled') {
            return;
          }
          continue;
        }
        if (forceDiscovery) {
          forceDiscovery = false;
          const discovery = queuedDiscovery || (await runDiscovery());
          queuedDiscovery = null;
          if (canceled) {
            return;
          }
          lastDiscovery = discovery;
          if (discovery.errors.length > 0) {
            throw discovery.errors[0];
          }
          if (signal.aborted && !state.abortHandled) {
            const hasRootPending = discovery.pending.some(
              (entry) => entry.boundaryId < 0
            );
            if (
              hasRootPending ||
              state.abortedBeforeSuspend ||
              discovery.pending.length === 0
            ) {
              const reason = getAbortReason(signal);
              notifyError(reason);
              fatalReported = true;
              throw reason;
            }
          }
          const revealed = computeRevealedBoundaries(state);
          state.revealedBoundaries = revealed;
          const hasRootPending = discovery.pending.some(
            (entry) => entry.boundaryId < 0
          );
          if (!shellResolved && !hasRootPending) {
            let shellPass = await runOutput('shell');
            let shellAttempts = 0;
            while (
              !canceled &&
              shellAttempts++ < 100 &&
              (state.pendingEntries?.length || 0) > 0
            ) {
              const newlyPending = state.pendingEntries || [];
              if (!newlyPending.some((entry) => entry.boundaryId >= 0)) {
                break;
              }
              syncDiscoveryResults(newlyPending);
              const rootPending = newlyPending.filter(
                (entry) => entry.boundaryId < 0
              );
              if (rootPending.length > 0) {
                latestRootEntries = rootPending;
                break;
              }
              shellPass = await runOutput('shell');
            }
            if (canceled) {
              return;
            }
            if (shellPass.errors.length > 0) {
              throw shellPass.errors[0];
            }
            const html = finalizeStreamHTML(shellPass.raw);
            resolveShellOnce(html);
            for (const id of revealed) {
              const cacheEntry = state.boundaryCache!.get(id);
              if (cacheEntry?.status === 'resolved') {
                emittedBoundaries.add(id);
              }
            }
            let hasPendingBoundary = false;
            for (const cacheEntry of state.boundaryCache!.values()) {
              if (cacheEntry.status === 'pending') {
                hasPendingBoundary = true;
                break;
              }
            }
            if (!hasPendingBoundary && !hasRootPending) {
              resolveFinalOnce(html);
              return;
            }
          } else if (shellResolved) {
            emitUpdates(revealed);
          }
          continue;
        }
        for (const cacheEntry of state.boundaryCache!.values()) {
          if (cacheEntry.status === 'pending' && cacheEntry.retry) {
            forceDiscovery = true;
            break;
          }
        }
        if (forceDiscovery) {
          continue;
        }
        const rootSettled = latestRootEntries.some((entry) => entry.settled);
        if (rootSettled) {
          forceDiscovery = true;
          continue;
        }
        const unsettled = collectUnsettledEntries();
        if (unsettled.length > 0) {
          const waitResult = await waitForNextSettlement();
          if (canceled) {
            return;
          }
          if (waitResult === 'aborted') {
            const abortResult = await handleAbort();
            if (abortResult === 'done' || abortResult === 'canceled') {
              return;
            }
            continue;
          }
          forceDiscovery = true;
          continue;
        }
        // All pending work settled and every retry was processed.
        if (!shellResolved) {
          const shellPass = await runOutput('shell');
          if (canceled) {
            return;
          }
          if (shellPass.errors.length > 0) {
            throw shellPass.errors[0];
          }
          const html = finalizeStreamHTML(shellPass.raw);
          resolveShellOnce(html);
        }
        const finalPass = await runOutput('final');
        if (canceled) {
          return;
        }
        if (finalPass.errors.length > 0) {
          throw finalPass.errors[0];
        }
        const finalHTML = finalizeStreamHTML(finalPass.raw);
        resolveFinalOnce(finalHTML);
        return;
      }
      const reason = new Error(
        'Maximum SSR streaming passes exceeded while resolving Suspense.'
      );
      throw reason;
    } catch (error) {
      if (canceled) {
        return;
      }
      if (!fatalReported) {
        notifyError(error);
      }
      if (!shellResolved) {
        rejectShell(error);
      }
      rejectFinalOnce(error);
    }
  });

  return { shell, final, cancel, cancelSilently, abort };
}
