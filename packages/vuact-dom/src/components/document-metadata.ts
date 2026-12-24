import {
  defineComponent,
  getCurrentInstance,
  h,
  onBeforeUnmount,
  onMounted,
  onUpdated,
  type ComponentInternalInstance,
} from 'vue';
import {
  getRootOptionsFromVueInstance,
  injectActivityHidden,
  useConfig,
} from 'vuact';

type MetadataTag = 'title' | 'meta' | 'link' | 'style' | 'script';

interface Snapshot {
  tag: MetadataTag;
  attrs: Record<string, any>;
  text: string;
  innerHTML?: string;
  inline: boolean;
  resource: boolean;
  key: string;
  href?: string;
  precedence?: string;
  hasItemProp: boolean;
  hasOnLoad: boolean;
  hasOnError: boolean;
  hasDisabled: boolean;
  hasPrecedence: boolean;
  hasValidRel: boolean;
  hasValidHref: boolean;
}

interface NormalEntry {
  element: HTMLElement;
  refs: number;
}

interface ResourceEntry {
  element: HTMLElement;
  refs: number;
  loaded: boolean;
  adopted?: boolean;
  loadPromise?: PromiseLike<void> & { status?: 'pending' | 'resolved' };
  resolveLoad?: () => void;
}

interface DocumentState {
  normal: Map<string, NormalEntry>;
  resources: Map<string, ResourceEntry>;
  precedenceOrder: string[];
}

const documentStates = new WeakMap<Document, DocumentState>();

function getDocumentState(doc: Document): DocumentState {
  let state = documentStates.get(doc);
  if (!state) {
    state = {
      normal: new Map(),
      resources: new Map(),
      precedenceOrder: [],
    };
    documentStates.set(doc, state);
  }
  return state;
}

const ATTRIBUTE_ALIASES: Record<string, string> = {
  charSet: 'charset',
  httpEquiv: 'http-equiv',
  crossOrigin: 'crossorigin',
  referrerPolicy: 'referrerpolicy',
  imageSrcSet: 'imagesrcset',
  imageSizes: 'imagesizes',
  fetchPriority: 'fetchpriority',
  itemProp: 'itemprop',
  hrefLang: 'hreflang',
  acceptCharset: 'accept-charset',
  className: 'class',
  htmlFor: 'for',
  autoComplete: 'autocomplete',
  autoFocus: 'autofocus',
  contentEditable: 'contenteditable',
  mediaGroup: 'mediagroup',
};

function normalizeAttrName(name: string) {
  return ATTRIBUTE_ALIASES[name] ?? name;
}

function isEventProp(name: string) {
  return /^on[A-Z]/.test(name);
}

function normalizeProps(rawAttrs: Record<string, any>) {
  const props: Record<string, any> = {};
  for (const key of Object.keys(rawAttrs)) {
    if (
      key === 'children' ||
      key === 'key' ||
      key === 'ref' ||
      key === 'suppressHydrationWarning' ||
      key === 'suppressContentEditableWarning'
    ) {
      continue;
    }
    if (key === 'innerHTML' || key === 'style') {
      props[key] = rawAttrs[key];
      continue;
    }
    if (isEventProp(key)) {
      props[key] = rawAttrs[key];
      continue;
    }
    const value = rawAttrs[key];
    if (value === undefined || value === null) {
      continue;
    }
    props[normalizeAttrName(key)] = value;
  }
  return props;
}

function extractText(node: any): string {
  if (node == null || typeof node === 'boolean') {
    return '';
  }
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    let result = '';
    for (const child of node) {
      result += extractText(child);
    }
    return result;
  }
  if (typeof node === 'object') {
    if (
      typeof node.children === 'string' ||
      typeof node.children === 'number'
    ) {
      return String(node.children);
    }
    if (Array.isArray(node.children)) {
      return extractText(node.children);
    }
    if (node.children && typeof node.children === 'object') {
      return extractText(node.children.default?.());
    }
  }
  return '';
}

function classifySnapshot(
  tag: MetadataTag,
  rawAttrs: Record<string, any>,
  slots: any,
  inSvgContext = false
): Snapshot {
  const normalized = normalizeProps(rawAttrs);
  const hasPrecedence = typeof rawAttrs.precedence === 'string';
  const precedence = hasPrecedence ? rawAttrs.precedence : undefined;
  const hasValidHref =
    typeof rawAttrs.href === 'string' && rawAttrs.href !== '';
  const validSrc = typeof rawAttrs.src === 'string' && rawAttrs.src !== '';
  const href =
    tag === 'script'
      ? typeof rawAttrs.src === 'string'
        ? rawAttrs.src
        : undefined
      : typeof rawAttrs.href === 'string'
        ? rawAttrs.href
        : undefined;
  const hasValidRel = typeof rawAttrs.rel === 'string' && rawAttrs.rel !== '';
  const rel =
    typeof rawAttrs.rel === 'string' ? rawAttrs.rel.toLowerCase() : undefined;
  const hasItemProp = rawAttrs.itemProp != null;
  const hasOnLoad = Boolean(rawAttrs.onLoad);
  const hasOnError = Boolean(rawAttrs.onError);
  const hasDisabled = rawAttrs.disabled != null;

  let inline = true;
  let resource = false;
  if (tag === 'title' || tag === 'meta') {
    inline = hasItemProp;
  } else if (tag === 'link') {
    if (hasItemProp) {
      inline = true;
    } else if (!hasValidRel || !hasValidHref || hasOnLoad || hasOnError) {
      inline = true;
    } else if (rel === 'stylesheet') {
      if (hasPrecedence && !hasDisabled) {
        inline = false;
        resource = true;
      } else {
        inline = true;
      }
    } else {
      inline = false;
    }
  } else if (tag === 'style') {
    if (hasItemProp) {
      inline = true;
    } else if (hasValidHref && hasPrecedence) {
      inline = false;
      resource = true;
    } else {
      inline = true;
    }
  } else if (tag === 'script') {
    const isAsync =
      rawAttrs.async &&
      typeof rawAttrs.async !== 'function' &&
      typeof rawAttrs.async !== 'symbol';
    if (!hasItemProp && isAsync && validSrc && !hasOnLoad && !hasOnError) {
      inline = false;
      resource = true;
    } else {
      inline = true;
    }
  }

  if (inSvgContext) {
    inline = true;
    resource = false;
  }

  const children = slots.default?.();
  const text = tag === 'title' || tag === 'style' ? extractText(children) : '';
  const innerHTML =
    typeof normalized.innerHTML === 'string' ? normalized.innerHTML : undefined;

  let key: string;
  if (resource) {
    key = `${tag}:${href ?? ''}`;
  } else {
    const attrsForKey: Array<[string, string]> = [];
    for (const name of Object.keys(normalized).sort()) {
      if (name === 'innerHTML' || name === 'style' || isEventProp(name)) {
        continue;
      }
      const value = normalized[name];
      if (value === undefined || value === null || value === false) {
        continue;
      }
      attrsForKey.push([name, value === true ? '' : String(value)]);
    }
    attrsForKey.push(['#text', text]);
    if (innerHTML !== undefined) {
      attrsForKey.push(['#html', innerHTML]);
    }
    key = `${tag}|${JSON.stringify(attrsForKey)}`;
  }

  return {
    tag,
    attrs: normalized,
    text,
    innerHTML,
    inline,
    resource,
    key,
    href,
    precedence,
    hasItemProp,
    hasOnLoad,
    hasOnError,
    hasDisabled,
    hasPrecedence,
    hasValidRel,
    hasValidHref,
  };
}

function validateLinkPropsForStyleResource(snap: Snapshot) {
  if (!__DEV__ || snap.hasItemProp) {
    return;
  }
  if (
    snap.tag !== 'link' ||
    snap.attrs.rel?.toLowerCase?.() !== 'stylesheet' ||
    !snap.hasPrecedence ||
    (!snap.hasOnLoad && !snap.hasOnError)
  ) {
    return;
  }
  const includedProps: string[] = [];
  if (snap.hasOnLoad) includedProps.push('`onLoad`');
  if (snap.hasOnError) includedProps.push('`onError`');
  if (snap.hasDisabled) includedProps.push('`disabled`');
  const joinProps = (list: string[]) =>
    list.length === 0
      ? ''
      : list.length === 1
        ? list[0]
        : list.length === 2
          ? `${list[0]} and ${list[1]}`
          : `${list.slice(0, -1).join(', ')}, and ${list[list.length - 1]}`;
  const includedPropsPhrase = joinProps(includedProps);
  const includedPropsWithCount =
    includedPropsPhrase + (includedProps.length === 1 ? ' prop' : ' props');
  const withArticlePhrase =
    includedProps.length === 1
      ? `an ${includedPropsWithCount}`
      : `the ${includedPropsWithCount}`;
  console.error(
    `React encountered a <link rel="stylesheet" href="${snap.href}" ... /> with a \`precedence\` prop that` +
      ` also included ${withArticlePhrase}. The presence of loading and error handlers indicates an intent to manage` +
      ' the stylesheet loading state from your Component code and React will not hoist or' +
      ' deduplicate this stylesheet. If your intent was to have React hoist and deduplicate this stylesheet' +
      ` using the \`precedence\` prop remove the ${includedPropsWithCount}, otherwise remove the \`precedence\` prop.`
  );
}

function getInlineMetadataElement(
  instance: ComponentInternalInstance
): Element | null {
  const el: any = (instance as any).subTree?.el;
  return el && el.nodeType === 1 ? (el as Element) : null;
}

function isOutsideMainDocument(element: Element): boolean {
  const parent = element.parentElement;
  if (!parent) {
    return true;
  }
  const doc = element.ownerDocument;
  if (parent === doc?.documentElement) {
    return true;
  }
  if ((parent as any).__vuactDocumentContainer) {
    return true;
  }
  return false;
}

function warnInlineMetadataOutsideDocument(
  instance: ComponentInternalInstance,
  snap: Snapshot
) {
  if (!__DEV__) {
    return;
  }
  const element = getInlineMetadataElement(instance);
  if (!element || !isOutsideMainDocument(element)) {
    return;
  }
  if (snap.tag === 'script') {
    warnHoistableNativeElement('script', snap.attrs, element);
    return;
  }
  if (snap.hasItemProp) {
    console.error(
      `Cannot render a <${snap.tag}> outside the main document if it has an \`itemProp\` prop. ` +
        '`itemProp` suggests the tag belongs to an `itemScope` which can appear anywhere in the DOM. ' +
        `If you were intending for React to hoist this <${snap.tag}> remove the \`itemProp\` prop. ` +
        'Otherwise, try moving this tag into the <head> or <body> of the Document.'
    );
    return;
  }
  if (snap.tag === 'style') {
    if (!snap.resource) {
      console.error(
        'Cannot render a <style> outside the main document without knowing its precedence ' +
          'and a unique href key. React can hoist and deduplicate <style> tags if you provide a ' +
          '`precedence` prop along with an `href` prop that does not conflict with the `href` ' +
          'values used in any other hoisted <style> or <link rel="stylesheet" ...> tags.  ' +
          'Note that hoisting <style> tags is considered an advanced feature that most will not use directly. ' +
          'Consider moving the <style> tag to the <head> or consider adding a `precedence="default"` ' +
          'and `href="some unique resource identifier"`.'
      );
    }
    return;
  }
  if (snap.tag !== 'link') {
    return;
  }
  if (!snap.hasValidRel || !snap.hasValidHref) {
    console.error(
      'Cannot render a <link> outside the main document without a `rel` and `href` prop.' +
        ' Try adding a `rel` and/or `href` prop to this <link> or moving the link into the <head> tag'
    );
    return;
  }
  if (snap.hasOnLoad || snap.hasOnError) {
    console.error(
      'Cannot render a <link> with onLoad or onError listeners outside the main document.' +
        ' Try removing onLoad={...} and onError={...} or moving it into the root <head> tag or' +
        ' somewhere in the <body>.'
    );
    return;
  }
  if (snap.attrs.rel?.toLowerCase?.() === 'stylesheet' && !snap.hasPrecedence) {
    console.error(
      'Cannot render a <link rel="stylesheet" /> outside the main document without knowing its precedence.' +
        ' Consider adding precedence="default" or moving it into the root <head> tag.'
    );
  }
}

function applyProps(
  element: HTMLElement,
  props: Record<string, any>,
  eventListeners: Map<string, EventListener>,
  doc: Document
) {
  // Remove attributes that no longer exist.
  const nextNames = new Set<string>();
  for (const key of Object.keys(props)) {
    if (
      key === 'innerHTML' ||
      key === 'style' ||
      key === 'precedence' ||
      (key === 'href' && element.getAttribute('data-href') !== null) ||
      isEventProp(key)
    ) {
      continue;
    }
    nextNames.add(key);
  }
  for (const attr of Array.from(element.attributes)) {
    if (
      attr.name !== 'data-precedence' &&
      attr.name !== 'data-href' &&
      !nextNames.has(attr.name)
    ) {
      element.removeAttribute(attr.name);
    }
  }

  for (const key of Object.keys(props)) {
    const value = props[key];
    if (key === 'innerHTML' || key === 'precedence') {
      continue;
    }
    if (key === 'style') {
      if (typeof value === 'string') {
        element.style.cssText = value;
      } else if (value && typeof value === 'object') {
        element.style.cssText = '';
        for (const styleName of Object.keys(value)) {
          const styleValue = value[styleName];
          if (styleValue == null) {
            continue;
          }
          if (styleName.startsWith('--')) {
            element.style.setProperty(styleName, String(styleValue));
          } else {
            const cssName = styleName.replace(
              /[A-Z]/g,
              (m) => `-${m.toLowerCase()}`
            );
            element.style.setProperty(cssName, String(styleValue));
          }
        }
      }
      continue;
    }
    if (key === 'href' && element.getAttribute('data-href') !== null) {
      continue;
    }
    if (isEventProp(key)) {
      const eventName = key.slice(2).toLowerCase();
      const listener = value as EventListener | null;
      const existing = eventListeners.get(eventName);
      if (existing && existing !== listener) {
        element.removeEventListener(eventName, existing);
        eventListeners.delete(eventName);
      }
      if (typeof listener === 'function') {
        element.addEventListener(eventName, listener);
        eventListeners.set(eventName, listener);
      }
      continue;
    }
    if (value === undefined || value === null || value === false) {
      continue;
    }
    if (value === true) {
      element.setAttribute(normalizeAttrName(key), '');
    } else {
      element.setAttribute(normalizeAttrName(key), String(value));
    }
  }

  // Keep only listeners that are still present.
  for (const [eventName, listener] of Array.from(eventListeners)) {
    const propName = `on${eventName[0].toUpperCase()}${eventName.slice(1)}`;
    if (props[propName] !== listener) {
      element.removeEventListener(eventName, listener);
      eventListeners.delete(eventName);
    }
  }
}

function setElementContent(
  element: HTMLElement,
  snap: Snapshot,
  doc: Document
) {
  if (snap.tag === 'meta' || snap.tag === 'link') {
    return;
  }
  if (snap.tag === 'script' && snap.resource) {
    return;
  }
  if (snap.innerHTML !== undefined) {
    element.innerHTML = snap.innerHTML;
  } else {
    element.textContent = snap.text;
  }
}

function insertResourceByPrecedence(
  doc: Document,
  state: DocumentState,
  element: HTMLElement,
  precedence: string
) {
  let index = state.precedenceOrder.indexOf(precedence);
  if (index === -1) {
    state.precedenceOrder.push(precedence);
    index = state.precedenceOrder.length - 1;
  }
  const head = doc.head || doc.documentElement;
  if (!head) {
    return;
  }
  const resources = [
    ...head.querySelectorAll(':scope > [data-precedence]'),
  ] as HTMLElement[];
  for (const existing of resources) {
    if (existing === element) {
      continue;
    }
    const existingPrecedence = existing.getAttribute('data-precedence') || '';
    const existingIndex = state.precedenceOrder.indexOf(existingPrecedence);
    if (existingIndex > index) {
      head.insertBefore(element, existing);
      return;
    }
  }
  head.appendChild(element);
}

function createHoistedElement(doc: Document, snap: Snapshot) {
  const element = doc.createElement(snap.tag) as HTMLElement;
  if (snap.tag === 'style' && snap.resource) {
    element.setAttribute('data-href', snap.href ?? snap.attrs.href ?? '');
  }
  if (snap.resource && snap.tag !== 'script') {
    element.setAttribute('data-precedence', snap.precedence ?? 'default');
  }
  const listeners = new Map<string, EventListener>();
  applyProps(element, snap.attrs, listeners, doc);
  setElementContent(element, snap, doc);
  return { element, listeners };
}

function updateHoistedElement(
  element: HTMLElement,
  snap: Snapshot,
  listeners: Map<string, EventListener>,
  doc: Document
) {
  applyProps(element, snap.attrs, listeners, doc);
  setElementContent(element, snap, doc);
}

function findExistingNormalElement(
  doc: Document,
  snap: Snapshot
): HTMLElement | null {
  const elements = Array.from(doc.querySelectorAll(snap.tag)) as HTMLElement[];
  for (const element of elements) {
    let matches = true;
    for (const name of Object.keys(snap.attrs)) {
      if (name === 'style' || isEventProp(name)) {
        continue;
      }
      const value = snap.attrs[name];
      if (value === undefined || value === null || value === false) {
        continue;
      }
      const expected = value === true ? '' : String(value);
      if (element.getAttribute(name) !== expected) {
        matches = false;
        break;
      }
    }
    if (!matches) {
      continue;
    }
    if (snap.tag === 'title' || snap.tag === 'style') {
      if (snap.innerHTML !== undefined) {
        if (element.innerHTML !== snap.innerHTML) {
          matches = false;
        }
      } else if (element.textContent !== snap.text) {
        matches = false;
      }
    }
    if (matches) {
      return element;
    }
  }
  return null;
}

function acquireNormal(doc: Document, snap: Snapshot): NormalEntry {
  const state = getDocumentState(doc);
  let entry = state.normal.get(snap.key);
  if (
    entry &&
    (entry.element.ownerDocument !== doc || !entry.element.isConnected)
  ) {
    state.normal.delete(snap.key);
    entry = undefined;
  }
  if (entry) {
    entry.refs++;
    return entry;
  }
  // Adopt a matching element that already exists in the document (e.g. one
  // rendered by SSR) instead of creating a duplicate hoisted node.
  const existing = findExistingNormalElement(doc, snap);
  if (existing) {
    const listeners: Map<string, EventListener> =
      (existing as any).__vuactListeners || new Map();
    (existing as any).__vuactListeners = listeners;
    entry = { element: existing, refs: 1 };
    state.normal.set(snap.key, entry);
    return entry;
  }
  const { element, listeners } = createHoistedElement(doc, snap);
  entry = { element, refs: 1 };
  state.normal.set(snap.key, entry);
  (element as any).__vuactListeners = listeners;
  const head = doc.head || doc.documentElement;
  if (head) {
    head.appendChild(element);
  }
  return entry;
}

function releaseNormal(doc: Document, key: string) {
  const state = getDocumentState(doc);
  const entry = state.normal.get(key);
  if (!entry) {
    return;
  }
  entry.refs--;
  if (entry.refs <= 0) {
    state.normal.delete(key);
    entry.element.remove();
    const listeners: Map<string, EventListener> | undefined = (
      entry.element as any
    ).__vuactListeners;
    if (listeners) {
      for (const [eventName, listener] of listeners) {
        entry.element.removeEventListener(eventName, listener);
      }
      listeners.clear();
    }
  }
}

function findExistingResourceElement(
  doc: Document,
  snap: Snapshot
): HTMLElement | null {
  if (snap.href == null) {
    return null;
  }
  if (snap.tag === 'link') {
    const links = doc.querySelectorAll('link');
    for (const link of links) {
      if (
        (link.getAttribute('rel') || '').toLowerCase() === 'stylesheet' &&
        link.getAttribute('href') === snap.href
      ) {
        return link as HTMLElement;
      }
    }
    return null;
  }
  if (snap.tag === 'style') {
    const styles = doc.querySelectorAll('style[data-href]');
    for (const style of styles) {
      const value = style.getAttribute('data-href') || '';
      if (value.split(/\s+/).includes(snap.href)) {
        return style as HTMLElement;
      }
    }
    return null;
  }
  if (snap.tag === 'script') {
    const scripts = doc.querySelectorAll('script[async]');
    for (const script of scripts) {
      if (script.getAttribute('src') === snap.href) {
        return script as HTMLElement;
      }
    }
  }
  return null;
}

function ensureResourceEntry(doc: Document, snap: Snapshot): ResourceEntry {
  const state = getDocumentState(doc);
  let entry = state.resources.get(snap.key);
  if (
    entry &&
    (entry.element.ownerDocument !== doc || !entry.element.isConnected)
  ) {
    state.resources.delete(snap.key);
    entry = undefined;
  }
  if (entry) {
    const head = doc.head || doc.documentElement;
    if (head && entry.element.parentNode !== head) {
      if (snap.tag === 'script') {
        head.appendChild(entry.element);
      } else {
        insertResourceByPrecedence(
          doc,
          state,
          entry.element,
          snap.precedence ?? 'default'
        );
      }
    }
    return entry;
  }

  const existing = findExistingResourceElement(doc, snap);
  if (existing) {
    if (snap.resource && snap.tag !== 'script') {
      const precedence = snap.precedence ?? 'default';
      if (existing.getAttribute('data-precedence') == null) {
        existing.setAttribute('data-precedence', precedence);
      }
      if (!state.precedenceOrder.includes(precedence)) {
        state.precedenceOrder.push(precedence);
      }
    }
    entry = {
      element: existing,
      refs: 0,
      loaded: true,
      adopted: true,
    };
    const listeners: Map<string, EventListener> =
      (existing as any).__vuactListeners || new Map();
    (existing as any).__vuactListeners = listeners;
    state.resources.set(snap.key, entry);
    return entry;
  }

  const { element, listeners } = createHoistedElement(doc, snap);
  entry = {
    element,
    refs: 0,
    loaded: snap.tag !== 'link',
  };
  (element as any).__vuactListeners = listeners;
  state.resources.set(snap.key, entry);
  if (snap.tag === 'script') {
    const head = doc.head || doc.documentElement;
    if (head) {
      head.appendChild(element);
    }
  } else {
    insertResourceByPrecedence(
      doc,
      state,
      element,
      snap.precedence ?? 'default'
    );
  }

  if (snap.tag === 'link' && snap.href != null) {
    let resolveLoad!: () => void;
    const loadPromise = new Promise<void>((resolve) => {
      resolveLoad = resolve;
    }) as Promise<void> & { status?: 'pending' | 'resolved' };
    loadPromise.status = 'pending';
    entry.loadPromise = loadPromise;
    entry.resolveLoad = () => {
      if (entry!.loaded) {
        return;
      }
      entry!.loaded = true;
      loadPromise.status = 'resolved';
      const resolve = resolveLoad;
      entry!.resolveLoad = undefined;
      resolve();
    };
    element.addEventListener('load', entry.resolveLoad, { once: true });
    element.addEventListener('error', entry.resolveLoad, { once: true });
  }
  return entry;
}

function hasSuspenseBoundaryAncestor(instance: any): boolean {
  let current = instance?.parent;
  while (current) {
    const type = current.type;
    if (type && type.__vuactSuspense) {
      const props = current.props || {};
      if (!props.noFallback) {
        return true;
      }
    }
    current = current.parent;
  }
  return false;
}

function acquireResource(doc: Document, snap: Snapshot) {
  const entry = ensureResourceEntry(doc, snap);
  entry.refs++;
  const listeners: Map<string, EventListener> =
    (entry.element as any).__vuactListeners || new Map();
  (entry.element as any).__vuactListeners = listeners;
  // Script resources retain their original DOM attributes once created; React
  // does not mutate an existing script resource on re-render.
  if (snap.tag !== 'script' && (!entry.adopted || snap.tag === 'link')) {
    updateHoistedElement(entry.element, snap, listeners, doc);
  }
  return entry;
}

function releaseResource(doc: Document, key: string) {
  const state = getDocumentState(doc);
  const entry = state.resources.get(key);
  if (entry) {
    entry.refs = Math.max(0, entry.refs - 1);
    // React retains style resources after the last referring component unmounts.
  }
}

export function checkDocumentResourceSuspense(
  vnode: any,
  config?: any
): PromiseLike<void> | null {
  if (!vnode || typeof vnode !== 'object') {
    return null;
  }
  if (vnode.type === hoistableLink) {
    const props = vnode.props || {};
    const rel =
      typeof props.rel === 'string' ? props.rel.toLowerCase() : undefined;
    if (
      rel === 'stylesheet' &&
      props.precedence != null &&
      props.href != null
    ) {
      const snap = classifySnapshot('link', props, {
        default: () => [],
      });
      const doc =
        config?.documentContainer ||
        (typeof document !== 'undefined' ? document : null);
      if (doc && doc.head) {
        const entry = ensureResourceEntry(doc, snap);
        if (!entry.loaded && entry.loadPromise) {
          return entry.loadPromise;
        }
      }
    }
  }
  const children = vnode.children;
  if (Array.isArray(children)) {
    for (const child of children) {
      const pending = checkDocumentResourceSuspense(child, config);
      if (pending) {
        return pending;
      }
    }
  }
  return null;
}

type NamespaceContext = 'svg' | 'html' | null;

function findVNodeInNamespaceContext(
  vnode: any,
  target: any,
  context: NamespaceContext
): { found: boolean; context: NamespaceContext } {
  if (vnode === target) {
    return { found: true, context };
  }
  if (Array.isArray(vnode)) {
    for (const child of vnode) {
      const result = findVNodeInNamespaceContext(child, target, context);
      if (result.found) {
        return result;
      }
    }
    return { found: false, context: null };
  }
  if (!vnode || typeof vnode !== 'object') {
    return { found: false, context: null };
  }
  let nextContext = context;
  if (typeof vnode.type === 'string') {
    const tag = vnode.type.toLowerCase();
    if (tag === 'svg') {
      nextContext = 'svg';
    } else if (tag === 'foreignobject') {
      nextContext = 'html';
    }
  }
  const children = vnode.children;
  if (Array.isArray(children)) {
    for (const child of children) {
      const result = findVNodeInNamespaceContext(child, target, nextContext);
      if (result.found) {
        return result;
      }
    }
  }
  return { found: false, context: null };
}

function isInstanceInSvgContext(instance: ComponentInternalInstance): boolean {
  let current: ComponentInternalInstance | null = instance;
  while (current) {
    const parent = current.parent as ComponentInternalInstance | null;
    if (!parent) {
      break;
    }
    const result = findVNodeInNamespaceContext(
      parent.subTree,
      current.vnode,
      null
    );
    if (result.found) {
      if (result.context === 'svg') {
        return true;
      }
      if (result.context === 'html') {
        return false;
      }
    }
    current = parent;
  }
  return false;
}

function exposeElement(instance: ComponentInternalInstance, element: Element) {
  // Let React refs attached to metadata/script components receive the actual
  // DOM node rather than Vue's component public instance.
  try {
    if (!(instance as any).exposed) {
      (instance as any).exposed = {};
    }
    (instance as any).exposeProxy = element;
  } catch {
    // exposeProxy is an internal Vue field.
  }
}

function createMetadataComponent(tag: MetadataTag) {
  return defineComponent({
    name: `VuactMetadata${tag[0].toUpperCase()}${tag.slice(1)}`,
    inheritAttrs: false,
    setup(_, { attrs, slots }) {
      const instance = getCurrentInstance()! as ComponentInternalInstance;
      const config = useConfig();
      const activityHidden = injectActivityHidden();
      // Legacy synchronous render keeps metadata elements inline for React 18
      // parity; createRoot/hydrateRoot use async mode and hoist them to head.
      const hoistEnabled = config?.asyncMode !== false;
      let latest: Snapshot | null = null;
      let latestSvgContext = false;
      let latestHiddenInstance = false;
      let committed: Snapshot | null = null;
      let registered: {
        doc: Document;
        kind: 'normal' | 'resource';
        key: string;
        element: HTMLElement;
        listeners?: Map<string, EventListener>;
      } | null = null;

      function cleanup() {
        if (!registered) {
          return;
        }
        const { doc, kind, key } = registered;
        registered = null;
        if (kind === 'resource') {
          releaseResource(doc, key);
        } else {
          releaseNormal(doc, key);
        }
      }

      function reportLinkTransition(previous: Snapshot, next: Snapshot) {
        if (tag !== 'link' || previous.resource === next.resource) {
          return;
        }
        if (previous.href !== next.href) {
          return;
        }
        const message = previous.resource
          ? 'Expected stylesheet with precedence to not be updated to a different kind of <link>. Check the `rel`, `href`, and `precedence` props of this component. Alternatively, check whether two different <link> components render in the same slot or share the same key.'
          : 'Expected <link> not to update to be updated to a stylesheet with precedence. Check the `rel`, `href`, and `precedence` props of this component. Alternatively, check whether two different <link> components render in the same slot or share the same key.';
        const error = new Error(message);
        const rootOptions = getRootOptionsFromVueInstance(instance);
        if (rootOptions?.onUncaughtError) {
          rootOptions.onUncaughtError(error, { componentStack: '' });
        } else {
          console.error(error);
        }
      }

      function reconcile() {
        if (!latest) {
          return;
        }
        if (latestHiddenInstance) {
          committed = latest;
          cleanup();
          return;
        }
        if (committed) {
          reportLinkTransition(committed, latest);
        }
        committed = latest;
        if (latest.inline || !hoistEnabled) {
          if (latest.inline && hoistEnabled && __DEV__ && !latestSvgContext) {
            validateLinkPropsForStyleResource(latest);
            warnInlineMetadataOutsideDocument(instance, latest);
          }
          cleanup();
          return;
        }
        if (!latest.inline && __DEV__ && !latestSvgContext) {
          validateLinkPropsForStyleResource(latest);
        }
        const doc =
          (config as any)?.documentContainer ||
          (typeof document !== 'undefined' ? document : null);
        if (!doc || !doc.head) {
          return;
        }
        if (
          registered &&
          registered.doc === doc &&
          registered.kind === (latest.resource ? 'resource' : 'normal') &&
          registered.key === latest.key
        ) {
          const listeners =
            registered.listeners ||
            (registered.element as any).__vuactListeners ||
            new Map<string, EventListener>();
          registered.listeners = listeners;
          if (latest.tag !== 'script') {
            updateHoistedElement(registered.element, latest, listeners, doc);
          }
          return;
        }
        cleanup();
        const kind = latest.resource ? 'resource' : 'normal';
        const entry = latest.resource
          ? acquireResource(doc, latest)
          : acquireNormal(doc, latest);
        registered = {
          doc,
          kind,
          key: latest.key,
          element: entry.element,
          listeners: (entry.element as any).__vuactListeners,
        };
        exposeElement(instance, entry.element);
      }

      onMounted(reconcile);
      onUpdated(reconcile);
      onBeforeUnmount(cleanup);

      return () => {
        const inSvgContext = isInstanceInSvgContext(instance);
        latestSvgContext = inSvgContext;
        const hiddenInActivity = !!activityHidden?.value;
        const snap = classifySnapshot(tag, attrs as any, slots, inSvgContext);
        latestHiddenInstance =
          hiddenInActivity && !snap.inline && !snap.resource;
        latest = snap;
        if (snap.resource && hoistEnabled && snap.tag === 'link') {
          const doc =
            (config as any)?.documentContainer ||
            (typeof document !== 'undefined' ? document : null);
          if (doc && doc.head) {
            const entry = ensureResourceEntry(doc, snap);
            if (
              !entry.loaded &&
              entry.loadPromise &&
              hasSuspenseBoundaryAncestor(instance)
            ) {
              (entry.loadPromise as any)._$vInstance = instance;
              throw entry.loadPromise;
            }
          }
        }
        if (snap.inline || !hoistEnabled) {
          cleanup();
          const inlineProps = { ...snap.attrs } as Record<string, any>;
          if (snap.innerHTML !== undefined) {
            inlineProps.innerHTML = snap.innerHTML;
          }
          inlineProps.ref = (element: any) => {
            if (element && element.nodeType === 1) {
              exposeElement(instance, element);
            }
          };
          return h(tag, inlineProps, slots.default?.());
        }
        return null;
      };
    },
  });
}

type HoistableWarningTag = 'script' | 'noscript' | 'template';

function isInSvgContext(element: Element): boolean {
  let current: Element | null = element.parentElement;
  while (current) {
    const tag = current.tagName.toLowerCase();
    if (tag === 'foreignobject') {
      return false;
    }
    if (tag === 'svg') {
      return true;
    }
    current = current.parentElement;
  }
  return false;
}

export function warnHoistableNativeElement(
  tag: string,
  props: Record<string, any>,
  element: Element
) {
  if (
    !__DEV__ ||
    (tag !== 'script' && tag !== 'noscript' && tag !== 'template') ||
    isInSvgContext(element) ||
    !isOutsideMainDocument(element)
  ) {
    return;
  }
  if (props.itemProp != null || props.itemprop != null) {
    if (tag === 'script') {
      console.error(
        `Cannot render a <${tag}> outside the main document if it has an \`itemProp\` prop. ` +
          '`itemProp` suggests the tag belongs to an `itemScope` which can appear anywhere in the DOM. ' +
          `If you were intending for React to hoist this <${tag}> remove the \`itemProp\` prop. ` +
          'Otherwise, try moving this tag into the <head> or <body> of the Document.'
      );
    }
    return;
  }
  if (tag === 'noscript' || tag === 'template') {
    console.error(
      `Cannot render <${tag}> outside the main document. Try moving it into the root <head> tag.`
    );
    return;
  }
  const isAsync =
    props.async &&
    typeof props.async !== 'function' &&
    typeof props.async !== 'symbol';
  if (!isAsync) {
    console.error(
      'Cannot render a sync or defer <script> outside the main document without knowing its order.' +
        ' Try adding async="" or moving it into the root <head> tag.'
    );
  } else if (props.onLoad || props.onError) {
    console.error(
      'Cannot render a <script> with onLoad or onError listeners outside the main document.' +
        ' Try removing onLoad={...} and onError={...} or moving it into the root <head> tag or' +
        ' somewhere in the <body>.'
    );
  } else if (!props.src || typeof props.src !== 'string') {
    console.error(
      'Cannot render a <script> outside the main document without `async={true}` and a non-empty `src` prop.' +
        ' Ensure there is a valid `src` and either make the script async or move it into the root <head> tag or' +
        ' somewhere in the <body>.'
    );
  }
}

export const hoistableTitle = createMetadataComponent('title');
export const hoistableMeta = createMetadataComponent('meta');
export const hoistableLink = createMetadataComponent('link');
export const hoistableStyle = createMetadataComponent('style');
export const hoistableScript = createMetadataComponent('script');
