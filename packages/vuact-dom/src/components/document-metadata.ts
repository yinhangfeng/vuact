import {
  defineComponent,
  getCurrentInstance,
  h,
  onBeforeUnmount,
  onMounted,
  onUpdated,
  type ComponentInternalInstance,
} from 'vue';
import { useConfig } from 'vuact';

type MetadataTag = 'title' | 'meta' | 'link' | 'style';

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
}

interface NormalEntry {
  element: HTMLElement;
  refs: number;
}

interface ResourceEntry {
  element: HTMLElement;
  refs: number;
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
    if (key === 'children' || key === 'key' || key === 'ref') {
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
  slots: any
): Snapshot {
  const normalized = normalizeProps(rawAttrs);
  const precedence =
    normalized.precedence != null ? String(normalized.precedence) : undefined;
  const href = normalized.href != null ? String(normalized.href) : undefined;
  const rel =
    typeof normalized.rel === 'string'
      ? normalized.rel.toLowerCase()
      : undefined;

  let inline = true;
  let resource = false;
  if (tag === 'title' || tag === 'meta') {
    inline = rawAttrs.itemProp != null;
  } else if (tag === 'link') {
    const hasItemProp = rawAttrs.itemProp != null;
    if (hasItemProp) {
      inline = true;
    } else if (rel === 'stylesheet' && precedence != null) {
      inline = false;
      resource = true;
    } else if (rel === 'stylesheet') {
      inline = true;
    } else {
      inline = false;
    }
  } else if (tag === 'style') {
    if (rawAttrs.itemProp != null) {
      inline = true;
    } else if (href != null && precedence != null) {
      inline = false;
      resource = true;
    } else {
      inline = true;
    }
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
  };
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
  if (snap.resource) {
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

function acquireNormal(doc: Document, snap: Snapshot): NormalEntry {
  const state = getDocumentState(doc);
  let entry = state.normal.get(snap.key);
  if (entry) {
    entry.refs++;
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

function acquireResource(doc: Document, snap: Snapshot) {
  const state = getDocumentState(doc);
  let entry = state.resources.get(snap.key);
  if (entry) {
    entry.refs++;
    if (entry.element.parentNode !== (doc.head || doc.documentElement)) {
      insertResourceByPrecedence(
        doc,
        state,
        entry.element,
        snap.precedence ?? 'default'
      );
    }
    const listeners: Map<string, EventListener> =
      (entry.element as any).__vuactListeners || new Map();
    (entry.element as any).__vuactListeners = listeners;
    updateHoistedElement(entry.element, snap, listeners, doc);
    return entry;
  }
  const { element, listeners } = createHoistedElement(doc, snap);
  entry = { element, refs: 1 };
  (element as any).__vuactListeners = listeners;
  state.resources.set(snap.key, entry);
  insertResourceByPrecedence(doc, state, element, snap.precedence ?? 'default');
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

function createMetadataComponent(tag: MetadataTag) {
  return defineComponent({
    name: `VuactMetadata${tag[0].toUpperCase()}${tag.slice(1)}`,
    inheritAttrs: false,
    setup(_, { attrs, slots }) {
      const instance = getCurrentInstance()! as ComponentInternalInstance;
      const config = useConfig();
      // Legacy synchronous render keeps metadata elements inline for React 18
      // parity; createRoot/hydrateRoot use async mode and hoist them to head.
      const hoistEnabled = config?.asyncMode !== false;
      let latest: Snapshot | null = null;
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

      function reconcile() {
        if (!latest || latest.inline || !hoistEnabled) {
          cleanup();
          return;
        }
        if (!document || !document.head) {
          return;
        }
        const doc = document;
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
          updateHoistedElement(registered.element, latest, listeners, doc);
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
        // Let refs attached to metadata elements receive the actual DOM node.
        try {
          (instance as any).exposed = entry.element;
          (instance as any).exposeProxy = entry.element;
        } catch {
          // exposeProxy is an internal Vue field.
        }
      }

      onMounted(reconcile);
      onUpdated(reconcile);
      onBeforeUnmount(cleanup);

      return () => {
        const snap = classifySnapshot(tag, attrs as any, slots);
        latest = snap;
        if (snap.inline || !hoistEnabled) {
          cleanup();
          const inlineProps = { ...snap.attrs } as Record<string, any>;
          if (snap.innerHTML !== undefined) {
            inlineProps.innerHTML = snap.innerHTML;
          }
          return h(tag, inlineProps, slots.default?.());
        }
        return null;
      };
    },
  });
}

export const hoistableTitle = createMetadataComponent('title');
export const hoistableMeta = createMetadataComponent('meta');
export const hoistableLink = createMetadataComponent('link');
export const hoistableStyle = createMetadataComponent('style');
