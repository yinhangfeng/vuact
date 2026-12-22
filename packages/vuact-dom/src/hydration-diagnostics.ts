import type { VuactRootErrorOptions } from './render';

type SnapshotNode =
  | { kind: 'text'; text: string }
  | {
      kind: 'element';
      tag: string;
      attrs: Record<string, string>;
      children: SnapshotNode[];
      html?: string;
    };

const ATTR_PROP_NAMES: Record<string, string> = {
  class: 'className',
  for: 'htmlFor',
  tabindex: 'tabIndex',
  crossorigin: 'crossOrigin',
  referrerpolicy: 'referrerPolicy',
  readonly: 'readOnly',
  maxlength: 'maxLength',
  minlength: 'minLength',
  contenteditable: 'contentEditable',
  spellcheck: 'spellCheck',
  autocomplete: 'autoComplete',
  autofocus: 'autoFocus',
  novalidate: 'noValidate',
  formaction: 'formAction',
};

function isIgnorableComment(node: Node): boolean {
  if (node.nodeType !== 8) {
    return false;
  }
  const data = (node as Comment).data;
  return data === '' || data === '[' || data === ']' || data === '---';
}

function snapshotNode(node: Node): SnapshotNode | null {
  if (node.nodeType === 3) {
    const text = (node as Text).data;
    return text === '' ? null : { kind: 'text', text };
  }
  if (node.nodeType !== 1) {
    // Ignore comments and Vue hydration anchor nodes.
    return null;
  }
  const element = node as Element;
  const attrs: Record<string, string> = {};
  for (const attr of Array.from(element.attributes)) {
    attrs[attr.name.toLowerCase()] = attr.value;
  }
  const children: SnapshotNode[] = [];
  for (const child of Array.from(element.childNodes)) {
    if (isIgnorableComment(child)) {
      continue;
    }
    const snap = snapshotNode(child);
    if (snap) {
      children.push(snap);
    }
  }
  return {
    kind: 'element',
    tag: element.tagName.toLowerCase(),
    attrs,
    children,
  };
}

export function captureHydrationSnapshot(node: Node): SnapshotNode | null {
  return snapshotNode(node);
}

function serializeVNodeClass(value: any): string | undefined {
  if (value == null || value === false) {
    return undefined;
  }
  if (typeof value === 'string') {
    return value;
  }
  if (Array.isArray(value)) {
    return value
      .map(serializeVNodeClass)
      .filter((part) => part != null && part !== '')
      .join(' ');
  }
  if (typeof value === 'object') {
    return Object.keys(value)
      .filter((key) => value[key])
      .join(' ');
  }
  return String(value);
}

function serializeVNodeStyle(value: any): string | undefined {
  if (value == null) {
    return undefined;
  }
  if (typeof value === 'string') {
    return value;
  }
  if (typeof value !== 'object') {
    return undefined;
  }
  return Object.keys(value)
    .map((key) => {
      const cssName = key
        .replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)
        .replace(/^ms-/, '-ms-');
      return `${cssName}: ${value[key]}`;
    })
    .join('; ');
}

function vnodePropsToAttrs(props: any): Record<string, string> {
  const attrs: Record<string, string> = {};
  if (!props) {
    return attrs;
  }
  for (const rawKey of Object.keys(props)) {
    if (
      rawKey === 'key' ||
      rawKey === 'ref' ||
      rawKey === 'children' ||
      rawKey === 'innerHTML' ||
      rawKey.startsWith('__') ||
      rawKey.startsWith('on') ||
      rawKey.startsWith('onUpdate')
    ) {
      continue;
    }
    const value = props[rawKey];
    if (value == null || value === false) {
      continue;
    }
    if (rawKey === 'class' || rawKey === 'className') {
      const cls = serializeVNodeClass(value);
      if (cls != null) {
        attrs.class = cls;
      }
      continue;
    }
    if (rawKey === 'style') {
      const style = serializeVNodeStyle(value);
      if (style != null) {
        attrs.style = style;
      }
      continue;
    }
    if (rawKey === 'innerHTML' || rawKey === 'textContent') {
      continue;
    }
    let attrName = rawKey;
    if (attrName === 'htmlFor') attrName = 'for';
    else if (attrName === 'tabIndex') attrName = 'tabindex';
    else if (attrName === 'crossOrigin') attrName = 'crossorigin';
    else if (attrName === 'readOnly') attrName = 'readonly';
    else if (attrName === 'maxLength') attrName = 'maxlength';
    else if (attrName === 'minLength') attrName = 'minlength';
    else if (attrName === 'contentEditable') attrName = 'contenteditable';
    else if (attrName === 'spellCheck') attrName = 'spellcheck';
    else if (attrName === 'autoComplete') attrName = 'autocomplete';
    else if (attrName === 'autoFocus') attrName = 'autofocus';
    else if (attrName === 'noValidate') attrName = 'novalidate';
    else if (attrName === 'formAction') attrName = 'formaction';
    attrs[attrName.toLowerCase()] = value === true ? '' : String(value);
  }
  return attrs;
}

function collectVNodeSnapshots(
  vnode: any,
  out: SnapshotNode[],
  seen: WeakSet<object>
): void {
  if (vnode == null || typeof vnode === 'boolean') {
    return;
  }
  if (typeof vnode === 'string' || typeof vnode === 'number') {
    out.push({ kind: 'text', text: String(vnode) });
    return;
  }
  if (Array.isArray(vnode)) {
    for (const child of vnode) {
      collectVNodeSnapshots(child, out, seen);
    }
    return;
  }
  if (typeof vnode !== 'object') {
    return;
  }
  if (seen.has(vnode)) {
    return;
  }
  seen.add(vnode);
  const type = vnode.type;
  const typeDesc = typeof type === 'symbol' ? String(type) : '';
  if (typeDesc.includes('Comment') || typeDesc.includes('v-cmt')) {
    return;
  }
  if (typeDesc.includes('Text') || typeDesc.includes('v-txt')) {
    out.push({ kind: 'text', text: String(vnode.children ?? '') });
    return;
  }
  if (typeof type === 'string') {
    const children: SnapshotNode[] = [];
    const rawChildren = vnode.children;
    if (typeof rawChildren === 'string' || typeof rawChildren === 'number') {
      if (rawChildren !== '') {
        children.push({ kind: 'text', text: String(rawChildren) });
      }
    } else if (rawChildren != null) {
      collectVNodeSnapshots(rawChildren, children, seen);
    }
    out.push({
      kind: 'element',
      tag: type.toLowerCase(),
      attrs: vnodePropsToAttrs(vnode.props),
      children,
    });
    return;
  }
  if (typeDesc.includes('Fragment') || typeDesc.includes('v-fgt')) {
    collectVNodeSnapshots(vnode.children, out, seen);
    return;
  }
  if (typeDesc.includes('Teleport')) {
    collectVNodeSnapshots(vnode.children, out, seen);
    return;
  }
  // Component vnode: descend into the rendered subtree.
  if (vnode.component) {
    collectVNodeSnapshots(vnode.component.subTree, out, seen);
  }
}

export function captureVNodeHydrationSnapshots(vnode: any): SnapshotNode[] {
  const snapshots: SnapshotNode[] = [];
  collectVNodeSnapshots(vnode, snapshots, new WeakSet());
  return snapshots;
}

function formatPropValue(value: string | undefined): string {
  return value === undefined ? 'null' : JSON.stringify(value);
}

function emitWarning(message: string) {
  console.error(`Warning: ${message}`);
}

function reportRecoverable(
  message: string,
  rootErrorOptions?: VuactRootErrorOptions
): void {
  const error = new Error(message);
  if (rootErrorOptions?.onRecoverableError) {
    try {
      rootErrorOptions.onRecoverableError(error, { componentStack: '' });
    } catch (callbackError) {
      console.error(callbackError);
    }
  }
}

function compareAttributes(
  server: Extract<SnapshotNode, { kind: 'element' }>,
  client: Extract<SnapshotNode, { kind: 'element' }>
): boolean {
  let hasMismatch = false;
  const allNames = new Set([
    ...Object.keys(server.attrs),
    ...Object.keys(client.attrs),
  ]);
  // React special-cases className, style and dangerous innerHTML in its
  // hydration diff. Regular attributes use their DOM name.
  for (const rawName of allNames) {
    const serverValue = server.attrs[rawName];
    const clientValue = client.attrs[rawName];
    if (serverValue === clientValue) {
      continue;
    }
    const propName = ATTR_PROP_NAMES[rawName] ?? rawName;
    const displayServer = formatPropValue(serverValue);
    const displayClient = formatPropValue(clientValue);
    if (rawName === 'style' && serverValue && clientValue) {
      const normalizeStyle = (value: string) =>
        value
          .split(';')
          .map((part) => part.trim().replace(/\s*:\s*/g, ':'))
          .filter(Boolean)
          .join(';');
      if (normalizeStyle(serverValue) === normalizeStyle(clientValue)) {
        continue;
      }
    }
    emitWarning(
      `Prop \`${propName}\` did not match. Server: ${displayServer} Client: ${displayClient}`
    );
    hasMismatch = true;
  }
  return hasMismatch;
}

function compareNodes(
  server: SnapshotNode | null,
  client: SnapshotNode | null,
  parentTag: string,
  state: { mismatch: boolean }
): void {
  if (!server && !client) {
    return;
  }
  if (server && !client) {
    if (server.kind === 'element') {
      emitWarning(
        `Did not expect server HTML to contain a <${server.tag}> in <${parentTag}>.`
      );
    } else if (server.text) {
      emitWarning(
        `Did not expect server HTML to contain the text node ${JSON.stringify(
          server.text
        )} in <${parentTag}>.`
      );
    }
    state.mismatch = true;
    return;
  }
  if (!server && client) {
    if (client.kind === 'element') {
      emitWarning(
        `Expected server HTML to contain a matching <${client.tag}> in <${parentTag}>.`
      );
    } else if (client.text) {
      emitWarning(
        `Expected server HTML to contain a matching text node for ${JSON.stringify(
          client.text
        )} in <${parentTag}>.`
      );
    }
    state.mismatch = true;
    return;
  }
  if (!server || !client) {
    return;
  }
  if (server.kind !== client.kind) {
    if (client.kind === 'element') {
      emitWarning(
        `Expected server HTML to contain a matching <${client.tag}> in <${parentTag}>.`
      );
    } else if (server.kind === 'element') {
      emitWarning(
        `Did not expect server HTML to contain a <${server.tag}> in <${parentTag}>.`
      );
    } else {
      emitWarning(
        `Text content did not match. Server: ${JSON.stringify(
          server.text
        )} Client: ${JSON.stringify(client.text)}`
      );
    }
    state.mismatch = true;
    return;
  }
  if (server.kind === 'text' && client.kind === 'text') {
    if (server.text !== client.text) {
      emitWarning(
        `Text content did not match. Server: ${JSON.stringify(
          server.text
        )} Client: ${JSON.stringify(client.text)}`
      );
      state.mismatch = true;
    }
    return;
  }
  if (server.kind !== 'element' || client.kind !== 'element') {
    return;
  }
  if (server.tag !== client.tag) {
    const hasMatchingServerChild = server.children.some(
      (child) => child.kind === 'element' && child.tag === client.tag
    );
    const hasMatchingClientChild = client.children.some(
      (child) => child.kind === 'element' && child.tag === server.tag
    );
    if (hasMatchingServerChild) {
      emitWarning(
        `Expected server HTML to contain a matching <${client.tag}> in <${parentTag}>.`
      );
    } else if (hasMatchingClientChild) {
      emitWarning(
        `Did not expect server HTML to contain a <${server.tag}> in <${parentTag}>.`
      );
    } else {
      emitWarning(
        `Expected server HTML to contain a matching <${client.tag}> in <${parentTag}>.`
      );
    }
    state.mismatch = true;
    return;
  }
  if (compareAttributes(server, client)) {
    state.mismatch = true;
  }
  const max = Math.max(server.children.length, client.children.length);
  for (let index = 0; index < max; index++) {
    compareNodes(
      server.children[index] ?? null,
      client.children[index] ?? null,
      client.tag,
      state
    );
  }
}

export function reportHydrationMismatches(
  serverSnapshot: SnapshotNode | null,
  container: Node,
  options?: VuactRootErrorOptions,
  clientVNodeSnapshots?: SnapshotNode[],
  compareAsElementRoot = false
): boolean {
  if (!serverSnapshot) {
    return false;
  }
  const clientSnapshot = captureHydrationSnapshot(container);
  const state = { mismatch: false };
  if (clientVNodeSnapshots && clientVNodeSnapshots.length > 0) {
    if (compareAsElementRoot) {
      compareNodes(
        serverSnapshot,
        clientVNodeSnapshots[0] ?? null,
        serverSnapshot.kind === 'element' ? serverSnapshot.tag : 'root',
        state
      );
    } else {
      const parentTag =
        serverSnapshot.kind === 'element' ? serverSnapshot.tag : 'root';
      const serverChildren =
        serverSnapshot.kind === 'element' ? serverSnapshot.children : [];
      const max = Math.max(serverChildren.length, clientVNodeSnapshots.length);
      for (let index = 0; index < max; index++) {
        compareNodes(
          serverChildren[index] ?? null,
          clientVNodeSnapshots[index] ?? null,
          parentTag,
          state
        );
      }
    }
  } else {
    if (!clientSnapshot) {
      return false;
    }
    if (compareAsElementRoot) {
      compareNodes(
        serverSnapshot,
        clientSnapshot,
        serverSnapshot.kind === 'element' ? serverSnapshot.tag : 'root',
        state
      );
    } else {
      const parentTag =
        serverSnapshot.kind === 'element' ? serverSnapshot.tag : 'body';
      const serverChildren =
        serverSnapshot.kind === 'element' ? serverSnapshot.children : [];
      const clientChildren =
        clientSnapshot.kind === 'element' ? clientSnapshot.children : [];
      const max = Math.max(serverChildren.length, clientChildren.length);
      for (let index = 0; index < max; index++) {
        compareNodes(
          serverChildren[index] ?? null,
          clientChildren[index] ?? null,
          parentTag,
          state
        );
      }
    }
  }
  if (state.mismatch) {
    const rootName =
      serverSnapshot.kind === 'element' ? `<${serverSnapshot.tag}>` : 'root';
    const errorMessage = 'Text content does not match server-rendered HTML.';
    emitWarning(
      `An error occurred during hydration. The server HTML was replaced with client content in ${rootName}.`
    );
    reportRecoverable(errorMessage, options);
  }
  return state.mismatch;
}
