import {
  Teleport,
  defineComponent,
  getCurrentInstance,
  h,
  onMounted,
  onUnmounted,
  onUpdated,
} from 'vue';
import { useConfig } from 'vuact';

type SingletonTag = 'html' | 'head' | 'body';

interface OwnerState {
  props: Record<string, any>;
  owner: object;
  htmlMode: boolean;
}

interface ManagerState {
  element: HTMLElement;
  owners: OwnerState[];
  managedAttrs: Set<string>;
  managedStyleKeys: Set<string>;
  eventState: Map<
    string,
    { property: string; eventType: string; original: any; current: any }
  >;
}

const managers = new WeakMap<Document, Record<string, ManagerState>>();

function getManager(
  doc: Document,
  tag: SingletonTag,
  element: HTMLElement
): ManagerState {
  let byTag = managers.get(doc);
  if (!byTag) {
    byTag = {};
    managers.set(doc, byTag);
  }
  let manager = byTag[tag];
  if (!manager || manager.element !== element) {
    manager = {
      element,
      owners: [],
      managedAttrs: new Set(),
      managedStyleKeys: new Set(),
      eventState: new Map(),
    };
    byTag[tag] = manager;
  }
  return manager;
}

function getSingletonElement(doc: Document, tag: SingletonTag): HTMLElement {
  if (tag === 'html') return doc.documentElement as HTMLElement;
  if (tag === 'head') return (doc.head || doc.documentElement) as HTMLElement;
  return (doc.body || doc.documentElement) as HTMLElement;
}

const ATTR_ALIASES: Record<string, string> = {
  className: 'class',
  htmlFor: 'for',
  httpEquiv: 'http-equiv',
  acceptCharset: 'accept-charset',
  charSet: 'charset',
  crossOrigin: 'crossorigin',
  referrerPolicy: 'referrerpolicy',
  fetchPriority: 'fetchpriority',
  autoComplete: 'autocomplete',
  autoFocus: 'autofocus',
  contentEditable: 'contenteditable',
  spellCheck: 'spellcheck',
  tabIndex: 'tabindex',
  readOnly: 'readonly',
  maxLength: 'maxlength',
  minLength: 'minlength',
  rowSpan: 'rowspan',
  colSpan: 'colspan',
  cellPadding: 'cellpadding',
  cellSpacing: 'cellspacing',
  encType: 'enctype',
  formAction: 'formaction',
  formMethod: 'formmethod',
  formTarget: 'formtarget',
  noValidate: 'novalidate',
  useMap: 'usemap',
  dateTime: 'datetime',
};

const SPECIAL_PROPS = new Set([
  'children',
  'key',
  'ref',
  'style',
  'dangerouslySetInnerHTML',
  'suppressHydrationWarning',
  'suppressContentEditableWarning',
  'defaultValue',
  'defaultChecked',
]);

function isEventProp(key: string) {
  return /^on[A-Z]/.test(key);
}

function toKebabCase(name: string) {
  if (name.startsWith('--')) return name;
  return name.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
}

function styleValueToCss(name: string, value: any) {
  if (typeof value === 'number' && value !== 0 && !name.startsWith('--')) {
    return `${value}px`;
  }
  return String(value);
}

function applySingletonProps(
  doc: Document,
  tag: SingletonTag,
  el: HTMLElement,
  manager: ManagerState
) {
  const active = manager.owners[manager.owners.length - 1];
  const rawProps: Record<string, any> = active?.props ?? {};

  const nextAttrs = new Map<string, string>();
  for (const key of Object.keys(rawProps)) {
    if (
      SPECIAL_PROPS.has(key) ||
      isEventProp(key) ||
      key.startsWith('__vuact')
    ) {
      continue;
    }
    const value = rawProps[key];
    if (value === undefined || value === null || value === false) {
      continue;
    }
    const attrName = ATTR_ALIASES[key] ?? key;
    nextAttrs.set(attrName, value === true ? '' : String(value));
  }

  for (const attrName of Array.from(manager.managedAttrs)) {
    if (!nextAttrs.has(attrName)) {
      el.removeAttribute(attrName);
      manager.managedAttrs.delete(attrName);
    }
  }
  for (const [attrName, value] of nextAttrs) {
    if (el.getAttribute(attrName) !== value) {
      el.setAttribute(attrName, value);
    }
    manager.managedAttrs.add(attrName);
  }

  // Style properties are tracked individually so external style changes on the
  // persistent singleton element are retained when React releases it.
  // Precedence note: these are applied as inline styles on the singleton
  // element, so they override author stylesheet rules; only properties React
  // managed are rolled back on release, while externally added style
  // properties are left in place.
  const nextStyle: Record<string, string> = {};
  const rawStyle = rawProps.style;
  if (typeof rawStyle === 'string') {
    const temp = doc.createElement('div');
    temp.style.cssText = rawStyle;
    for (let i = 0; i < temp.style.length; i++) {
      const prop = temp.style.item(i);
      nextStyle[prop] = temp.style.getPropertyValue(prop);
    }
  } else if (rawStyle && typeof rawStyle === 'object') {
    for (const key of Object.keys(rawStyle)) {
      const value = rawStyle[key];
      if (value == null || value === false) continue;
      nextStyle[toKebabCase(key)] = styleValueToCss(key, value);
    }
  }
  for (const prop of Array.from(manager.managedStyleKeys)) {
    if (!(prop in nextStyle)) {
      el.style.removeProperty(prop);
      manager.managedStyleKeys.delete(prop);
    }
  }
  for (const prop of Object.keys(nextStyle)) {
    if (el.style.getPropertyValue(prop) !== nextStyle[prop]) {
      el.style.setProperty(prop, nextStyle[prop]);
    }
    manager.managedStyleKeys.add(prop);
  }

  const nextEvents = new Map<
    string,
    { property: string; eventType: string; listener: any }
  >();
  for (const key of Object.keys(rawProps)) {
    if (!isEventProp(key)) continue;
    const listener = rawProps[key];
    const property = key.toLowerCase();
    const eventType = key.slice(2).toLowerCase();
    if (typeof listener === 'function') {
      nextEvents.set(property, { property, eventType, listener });
    } else if (listener === null) {
      nextEvents.set(property, { property, eventType, listener: null });
    }
  }
  for (const [property, state] of Array.from(manager.eventState)) {
    if (!nextEvents.has(property)) {
      if ((el as any)[property] === state.current) {
        (el as any)[property] = state.original;
      }
      if (typeof state.current === 'function') {
        el.removeEventListener(state.eventType, state.current);
      }
      manager.eventState.delete(property);
    }
  }
  for (const [property, { eventType, listener }] of nextEvents) {
    const existing = manager.eventState.get(property);
    if (existing) {
      if (existing.current !== listener) {
        el.removeEventListener(eventType, existing.current);
        if (typeof listener === 'function') {
          el.addEventListener(eventType, listener);
        }
        if ((el as any)[property] === existing.current) {
          (el as any)[property] = listener;
        }
        existing.current = listener;
      }
    } else {
      const original = (el as any)[property];
      (el as any)[property] = listener;
      if (typeof listener === 'function') {
        el.addEventListener(eventType, listener);
      }
      manager.eventState.set(property, {
        property,
        eventType,
        original,
        current: listener,
      });
    }
  }
}

function isRetainedResourceNode(node: Node) {
  if (node.nodeType !== 1) return false;
  const el = node as Element;
  if (el.tagName === 'STYLE' || el.tagName === 'SCRIPT') return true;
  if (
    el.tagName === 'LINK' &&
    (el.getAttribute('rel') || '').toLowerCase() === 'stylesheet'
  ) {
    return true;
  }
  return false;
}

export function resetDocumentSingletonState(doc: Document) {
  managers.delete(doc);
}

export function clearDocumentSingletonInitialContent(
  doc: Document,
  tag: SingletonTag
) {
  if (tag === 'html') return;
  clearInitialSingletonContent(getSingletonElement(doc, tag));
}

function clearInitialSingletonContent(el: HTMLElement) {
  for (const child of Array.from(el.childNodes)) {
    if (!isRetainedResourceNode(child)) {
      child.parentNode?.removeChild(child);
    }
  }
}

function warnDuplicateSingleton(tag: SingletonTag) {
  if (!__DEV__) return;
  console.error(
    `You are mounting a new ${tag} component when a previous one has not first unmounted. ` +
      `It is an error to render more than one ${tag} component at a time and attributes and ` +
      'children of these components will likely fail in unpredictable ways. ' +
      `Please only render a single instance of <${tag}> and if you need to mount a new one, ` +
      'ensure any previous ones have unmounted first.\n' +
      `    in ${tag} (at **)`
  );
}

function createDocumentSingleton(tag: SingletonTag) {
  const component = defineComponent({
    name: `VuactDocument${tag[0].toUpperCase()}${tag.slice(1)}`,
    inheritAttrs: false,
    setup(_, { attrs, slots }) {
      const instance = getCurrentInstance()!;
      const config = useConfig();
      const doc =
        ((attrs as any).__vuactDocumentContainer as Document | undefined) ||
        (typeof document !== 'undefined'
          ? document
          : ((config as any)?.documentContainer as Document));
      const el = getSingletonElement(doc, tag);
      const manager = getManager(doc, tag, el);
      const owner = {};
      let htmlMode = false;

      const isFirstOwner = manager.owners.length === 0;
      const hadExistingOwner = !isFirstOwner;
      const existingChildNodes = new Set(Array.from(el.childNodes));
      manager.owners.push({ props: {}, owner, htmlMode: false });
      if (manager.owners.length > 1) {
        warnDuplicateSingleton(tag);
      }
      if (isFirstOwner) {
        // Test harness adaptation marker for server-rendered singleton
        // elements: acquiring them from a fresh client root resets their
        // server attributes like React's singleton clear path.
        if ((el as any).__vuactServerRendered) {
          for (const attr of Array.from(el.attributes)) {
            el.removeAttribute(attr.name);
          }
          delete (el as any).__vuactServerRendered;
        }
        if (tag !== 'html') {
          clearInitialSingletonContent(el);
        }
      }

      try {
        (instance as any).exposed = el;
        (instance as any).exposeProxy = el;
      } catch {
        // Vue internal field; refs also resolve through component public proxy.
      }

      let lastRenderedHtml = false;

      function sync() {
        const rawProps =
          ((attrs as any).__vuactReactProps as Record<string, any>) || {};
        const entry = manager.owners.find((item) => item.owner === owner);
        const hasDangerous = 'dangerouslySetInnerHTML' in rawProps;
        if (entry) {
          entry.props = rawProps;
          entry.htmlMode = hasDangerous;
        }
        htmlMode = hasDangerous;
        if (hasDangerous) {
          const value = rawProps.dangerouslySetInnerHTML;
          el.innerHTML =
            value && value.__html != null ? String(value.__html) : '';
        }
        applySingletonProps(doc, tag, el, manager);
      }

      onMounted(() => {
        sync();
        if (hadExistingOwner) {
          const newElements: Element[] = [];
          let firstOldElement: ChildNode | null = null;
          for (const child of Array.from(el.childNodes)) {
            if (existingChildNodes.has(child)) {
              if (child.nodeType === 1 && firstOldElement === null) {
                firstOldElement = child;
              }
            } else if (child.nodeType === 1) {
              newElements.push(child as Element);
            }
          }
          if (newElements.length > 0) {
            const reference = firstOldElement ?? el.firstChild;
            for (const newElement of newElements) {
              if (reference) {
                el.insertBefore(newElement, reference);
              } else {
                el.appendChild(newElement);
              }
            }
          }
        }
      });
      onUpdated(sync);
      onUnmounted(() => {
        const index = manager.owners.findIndex((item) => item.owner === owner);
        const releasing = index !== -1 ? manager.owners[index] : undefined;
        const remainingHtmlMode = manager.owners.some(
          (item, i) => i !== index && item.htmlMode
        );
        // Roll back imperatively injected HTML only when the releasing owner
        // owned it and no remaining owner still manages innerHTML; a
        // remaining htmlMode owner keeps its own innerHTML untouched.
        if (releasing?.htmlMode && !remainingHtmlMode) {
          el.innerHTML = '';
        }
        if (index !== -1) {
          manager.owners.splice(index, 1);
        }
        applySingletonProps(doc, tag, el, manager);
      });

      return () => {
        const rawProps =
          ((attrs as any).__vuactReactProps as Record<string, any>) || {};
        const hasDangerous = 'dangerouslySetInnerHTML' in rawProps;
        if (!hasDangerous && lastRenderedHtml) {
          // Clear imperatively injected HTML before Vue mounts slot children.
          el.innerHTML = '';
        }
        lastRenderedHtml = hasDangerous;
        if (hasDangerous) {
          return null;
        }
        return h(Teleport as any, { to: el }, slots.default?.());
      };
    },
  });
  (component as any).__vuactDocumentTag = tag;
  return component;
}

export const documentSingletonHtml = createDocumentSingleton('html');
export const documentSingletonHead = createDocumentSingleton('head');
export const documentSingletonBody = createDocumentSingleton('body');
