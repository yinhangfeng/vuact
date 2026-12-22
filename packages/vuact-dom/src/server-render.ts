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
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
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
      `<script${nonce} id="${escapeHtmlAttribute(shellId)}">${options.bootstrapScriptContent}</script>`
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

interface SSRSuspenseState {
  counter: number;
  suspended: Set<number>;
  changed: boolean;
}

function createSSRSuspenseState(): SSRSuspenseState {
  return {
    counter: 0,
    suspended: new Set(),
    changed: false,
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

export function finalizeServerHTML(
  html: string,
  stripTextSeparators = false
): string {
  if (!html) {
    return html;
  }
  let out = '';
  let i = 0;
  const lowerHtml = html.toLowerCase();
  while (i < html.length) {
    const lt = html.indexOf('<', i);
    if (lt === -1) {
      out += html.slice(i);
      break;
    }
    out += html.slice(i, lt);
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
      } else if (
        stripTextSeparators &&
        (comment === '<!---->' ||
          comment === '<!--[-->' ||
          comment === '<!--[!-->' ||
          comment === '<!--]-->')
      ) {
        // Static markup has no hydration step; drop Vue anchors to match
        // React's renderToStaticMarkup output.
      } else {
        // Preserve Vue fragment/comment anchors so client hydration can reuse
        // server markup. A root containing only comments is stripped below.
        out += comment;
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
        out +=
          VOID_ELEMENTS.has(name) && !selfClosing
            ? tag.slice(0, -1) + '/>'
            : tag;
        i = gt + 1;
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
    i = gt + 1;
  }
  const trimmed = out.trim();
  if (
    trimmed === '' ||
    /^(?:<!---->|<!--\[!-->|<!--\[-->|<!--\]-->)+$/.test(trimmed)
  ) {
    return '';
  }
  return ensureDocumentRoot(out, stripTextSeparators);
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
      ...(ssrSuspenseState
        ? { __vuactSSRSuspenseState: ssrSuspenseState }
        : null),
    } as any,
    options?.identifierPrefix
  );
  const errors: unknown[] = [];
  const app = createApp({ render: () => root });
  app.config.errorHandler = (error) => {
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
    if (errors.length > 0) {
      throw errors[0];
    }
    if (!state.changed) {
      break;
    }
  }
  return finalizeServerHTML(html, staticMarkup);
}
