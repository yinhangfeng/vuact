import { withCapturedOwnerStack } from 'vuact';
import type { VuactRootErrorOptions } from './render';

type SnapshotNode =
  | { kind: 'text'; text: string; owners?: string[] }
  | {
      kind: 'element';
      tag: string;
      attrs: Record<string, string>;
      children: SnapshotNode[];
      html?: string;
      rawHtml?: string;
      owners?: string[];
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

const HYDRATION_MISMATCH_EXPLANATION = `

- A server/client branch \`if (typeof window !== 'undefined')\`.
- Variable input such as \`Date.now()\` or \`Math.random()\` which changes each time it's called.
- Date formatting in a user's locale which doesn't match the server.
- External changing data without sending a snapshot of it along with the HTML.
- Invalid HTML tag nesting.

It can also happen if the client has a browser extension installed which messes with the HTML before React loaded.

https://react.dev/link/hydration-mismatch
`;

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
    const name = attr.name.toLowerCase();
    if (name === 'nonce') {
      const nonceProp = (element as any).nonce;
      attrs.nonce =
        typeof nonceProp === 'string' && nonceProp !== ''
          ? nonceProp
          : attr.value;
      continue;
    }
    attrs[name] = attr.value;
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
    rawHtml: element.innerHTML,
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
      rawKey === 'dangerouslySetInnerHTML' ||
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
    if (rawKey === 'textContent') {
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

function getVNodeInnerHTML(props: any): string | undefined {
  if (!props) {
    return undefined;
  }
  if (typeof props.innerHTML === 'string') {
    return props.innerHTML;
  }
  const dangerous = props.dangerouslySetInnerHTML;
  if (dangerous && typeof dangerous.__html === 'string') {
    return dangerous.__html;
  }
  return undefined;
}

function getVNodeComponentName(vnode: any): string | null {
  const type = vnode?.type;
  if (!type || typeof type === 'string' || typeof type === 'symbol') {
    return null;
  }
  const name = type.displayName || type.name;
  if (
    typeof name !== 'string' ||
    name === '' ||
    name === 'VuactRootComponent' ||
    name === 'VuactSyncRoot' ||
    name.startsWith('Vuact')
  ) {
    return null;
  }
  return name;
}

function collectVNodeSnapshots(
  vnode: any,
  out: SnapshotNode[],
  seen: WeakSet<object>,
  owners: string[] = []
): void {
  if (vnode == null || typeof vnode === 'boolean') {
    return;
  }
  const ownerSnapshot = owners.length > 0 ? [...owners] : undefined;
  if (typeof vnode === 'string' || typeof vnode === 'number') {
    out.push({ kind: 'text', text: String(vnode), owners: ownerSnapshot });
    return;
  }
  if (Array.isArray(vnode)) {
    for (const child of vnode) {
      collectVNodeSnapshots(child, out, seen, owners);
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
    out.push({
      kind: 'text',
      text: String(vnode.children ?? ''),
      owners: ownerSnapshot,
    });
    return;
  }
  if (typeof type === 'string') {
    const children: SnapshotNode[] = [];
    const rawChildren = vnode.children;
    const rawHtml = getVNodeInnerHTML(vnode.props);
    if (rawHtml !== undefined) {
      // dangerouslySetInnerHTML owns the element's children.
    } else if (
      typeof rawChildren === 'string' ||
      typeof rawChildren === 'number'
    ) {
      if (rawChildren !== '') {
        children.push({
          kind: 'text',
          text: String(rawChildren),
          owners: ownerSnapshot,
        });
      }
    } else if (rawChildren != null) {
      collectVNodeSnapshots(rawChildren, children, seen, owners);
    }
    out.push({
      kind: 'element',
      tag: type.toLowerCase(),
      attrs: vnodePropsToAttrs(vnode.props),
      children,
      html: rawHtml,
      owners: ownerSnapshot,
    });
    return;
  }
  if (typeDesc.includes('Fragment') || typeDesc.includes('v-fgt')) {
    collectVNodeSnapshots(vnode.children, out, seen, owners);
    return;
  }
  if (typeDesc.includes('Teleport')) {
    collectVNodeSnapshots(vnode.children, out, seen, owners);
    return;
  }
  // Component vnode: descend into the rendered subtree.
  if (vnode.component) {
    const componentName = getVNodeComponentName(vnode);
    collectVNodeSnapshots(
      vnode.component.subTree,
      out,
      seen,
      componentName ? [...owners, componentName] : owners
    );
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

function reportRecoverable(
  message: string,
  rootErrorOptions?: VuactRootErrorOptions,
  componentStack = ''
): void {
  const error = new Error(message);
  if (rootErrorOptions?.onRecoverableError) {
    try {
      rootErrorOptions.onRecoverableError(error, { componentStack });
    } catch (callbackError) {
      console.error(callbackError);
    }
  }
}

type MismatchKind = 'text' | 'attributes' | 'structure';

interface CompareState {
  mismatch: boolean;
  kinds: Set<MismatchKind>;
  details: string[];
  treeLines: string[];
  ownerStack?: string;
}

function recordDetail(state: CompareState, message: string): void {
  state.details.push(message);
}

function formatOwnerStack(
  hostTag: string | undefined,
  owners: string[] | undefined
): string | undefined {
  const names: string[] = [];
  if (hostTag) {
    names.push(hostTag);
  }
  if (owners) {
    for (let index = owners.length - 1; index >= 0; index--) {
      const owner = owners[index];
      if (owner && owner !== names[names.length - 1]) {
        names.push(owner);
      }
    }
  }
  if (names.length === 0) {
    return undefined;
  }
  return names.map((name) => `\n    in ${name} (at **)`).join('');
}

function recordOwnerStack(
  state: CompareState,
  hostTag: string | undefined,
  clientNode?: SnapshotNode | null,
  fallbackOwners?: string[]
): void {
  if (state.ownerStack !== undefined) {
    return;
  }
  const owners =
    clientNode && 'owners' in clientNode && clientNode.owners
      ? clientNode.owners
      : fallbackOwners;
  const stack = formatOwnerStack(hostTag, owners);
  if (stack) {
    state.ownerStack = stack;
  }
}

function elementAttrsText(
  snap: Extract<SnapshotNode, { kind: 'element' }>
): string {
  const parts = Object.keys(snap.attrs).map(
    (name) => `${name}=${JSON.stringify(snap.attrs[name])}`
  );
  return parts.length > 0 ? ` ${parts.join(' ')}` : '';
}

function pushTreeLine(state: CompareState, depth: number, line: string): void {
  state.treeLines.push(`${'  '.repeat(depth)}${line}`);
}

function formatValueProp(value: string | undefined) {
  return value === undefined ? 'null' : JSON.stringify(value);
}

function escapeSnapshotText(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function serializeSnapshotNode(node: SnapshotNode): string {
  if (node.kind === 'text') {
    return escapeSnapshotText(node.text);
  }
  const attrs = Object.keys(node.attrs)
    .map((name) => ` ${name}=${JSON.stringify(node.attrs[name])}`)
    .join('');
  const children = node.children.map(serializeSnapshotNode).join('');
  return `<${node.tag}${attrs}>${children}</${node.tag}>`;
}

function compareAttributes(
  server: Extract<SnapshotNode, { kind: 'element' }>,
  client: Extract<SnapshotNode, { kind: 'element' }>,
  state: CompareState,
  depth: number
): void {
  let hasMismatch = false;
  const allNames = new Set([
    ...Object.keys(server.attrs),
    ...Object.keys(client.attrs),
  ]);
  const attrDiffLines: string[] = [];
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
    recordDetail(
      state,
      `Prop \`${propName}\` did not match. Server: ${displayServer} Client: ${displayClient}`
    );
    state.kinds.add('attributes');
    hasMismatch = true;
    attrDiffLines.push(`+ ${propName}=${displayClient}`);
    attrDiffLines.push(`- ${propName}=${displayServer}`);
  }

  if (client.html !== undefined) {
    const serverHtml =
      server.html !== undefined
        ? server.html
        : server.rawHtml !== undefined
          ? server.rawHtml
          : server.children.map(serializeSnapshotNode).join('');
    if (serverHtml !== client.html) {
      recordDetail(
        state,
        `Prop \`dangerouslySetInnerHTML\` did not match. Server: ${formatPropValue(
          serverHtml
        )} Client: ${formatPropValue(client.html)}`
      );
      state.kinds.add('attributes');
      hasMismatch = true;
      attrDiffLines.push(`+ __html: ${JSON.stringify(client.html)}`);
      attrDiffLines.push(`- __html: ${JSON.stringify(serverHtml)}`);
    }
  }

  if (hasMismatch) {
    state.mismatch = true;
  }
  if (hasMismatch && attrDiffLines.length > 0) {
    const indent = '  '.repeat(depth);
    const tagPrefix = `<${client.tag}`;
    state.treeLines.push(`${indent}${tagPrefix}`);
    for (const line of attrDiffLines) {
      state.treeLines.push(`${indent}  ${line}`);
    }
    state.treeLines.push(`${indent}>`);
    // The opening tag was already emitted by the caller; replace it.
    const openIndex = state.treeLines.length - attrDiffLines.length - 3;
    if (
      state.treeLines[openIndex] ===
      `${indent}${tagPrefix}${elementAttrsText(client)}>`
    ) {
      state.treeLines.splice(openIndex, 1);
    }
  }
}

function childMatchKey(node: SnapshotNode): string {
  return node.kind === 'text' ? `t:${node.text}` : `e:${node.tag}`;
}

interface ChildAlignOp {
  server: SnapshotNode | null;
  client: SnapshotNode | null;
}

function alignChildren(
  serverChildren: SnapshotNode[],
  clientChildren: SnapshotNode[]
): ChildAlignOp[] {
  const m = serverChildren.length;
  const n = clientChildren.length;
  if (m === 0 || n === 0) {
    return [
      ...serverChildren.map((child) => ({ server: child, client: null })),
      ...clientChildren.map((child) => ({ server: null, client: child })),
    ];
  }
  const sKeys = serverChildren.map(childMatchKey);
  const cKeys = clientChildren.map(childMatchKey);
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    new Array<number>(n + 1).fill(0)
  );
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (sKeys[i] === cKeys[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }
  const ops: ChildAlignOp[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (sKeys[i] === cKeys[j]) {
      ops.push({ server: serverChildren[i], client: clientChildren[j] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      ops.push({ server: serverChildren[i], client: null });
      i++;
    } else {
      ops.push({ server: null, client: clientChildren[j] });
      j++;
    }
  }
  while (i < m) {
    ops.push({ server: serverChildren[i++], client: null });
  }
  while (j < n) {
    ops.push({ server: null, client: clientChildren[j++] });
  }
  // Collapse unmatched text pairs into a direct text comparison so a changed
  // string still reports a text mismatch rather than delete+insert noise.
  const collapsed: ChildAlignOp[] = [];
  for (let index = 0; index < ops.length; index++) {
    const current = ops[index];
    const next = ops[index + 1];
    if (
      current.server?.kind === 'text' &&
      current.client === null &&
      next &&
      next.server === null &&
      next.client?.kind === 'text'
    ) {
      collapsed.push({ server: current.server, client: next.client });
      index++;
    } else if (
      current.client?.kind === 'text' &&
      current.server === null &&
      next &&
      next.client === null &&
      next.server?.kind === 'text'
    ) {
      collapsed.push({ server: next.server, client: current.client });
      index++;
    } else {
      collapsed.push(current);
    }
  }
  return collapsed;
}

function compareChildLists(
  serverChildren: SnapshotNode[],
  clientChildren: SnapshotNode[],
  parentTag: string,
  state: CompareState,
  depth: number,
  parentOwners?: string[]
) {
  for (const op of alignChildren(serverChildren, clientChildren)) {
    compareNodes(op.server, op.client, parentTag, state, depth, parentOwners);
  }
}

function compareNodes(
  server: SnapshotNode | null,
  client: SnapshotNode | null,
  parentTag: string,
  state: CompareState,
  depth: number,
  parentOwners?: string[]
): void {
  if (!server && !client) {
    return;
  }
  if (server && !client) {
    state.kinds.add('structure');
    recordOwnerStack(state, parentTag, null, parentOwners);
    if (server.kind === 'element') {
      recordDetail(
        state,
        `Did not expect server HTML to contain a <${server.tag}> in <${parentTag}>.`
      );
      pushTreeLine(
        state,
        depth,
        `- <${server.tag}${elementAttrsText(server)}>`
      );
    } else if (server.text) {
      recordDetail(
        state,
        `Did not expect server HTML to contain the text node ${JSON.stringify(
          server.text
        )} in <${parentTag}>.`
      );
      pushTreeLine(state, depth, `- ${server.text}`);
    }
    state.mismatch = true;
    return;
  }
  if (!server && client) {
    state.kinds.add('structure');
    recordOwnerStack(
      state,
      client.kind === 'element' ? client.tag : parentTag,
      client,
      parentOwners
    );
    if (client.kind === 'element') {
      recordDetail(
        state,
        `Expected server HTML to contain a matching <${client.tag}> in <${parentTag}>.`
      );
      pushTreeLine(
        state,
        depth,
        `+ <${client.tag}${elementAttrsText(client)}>`
      );
    } else if (client.text) {
      recordDetail(
        state,
        `Expected server HTML to contain a matching text node for ${JSON.stringify(
          client.text
        )} in <${parentTag}>.`
      );
      pushTreeLine(state, depth, `+ ${client.text}`);
    }
    state.mismatch = true;
    return;
  }
  if (!server || !client) {
    return;
  }
  if (server.kind !== client.kind) {
    state.kinds.add('structure');
    recordOwnerStack(
      state,
      client.kind === 'element' ? client.tag : parentTag,
      client,
      parentOwners
    );
    if (client.kind === 'element') {
      recordDetail(
        state,
        `Expected server HTML to contain a matching <${client.tag}> in <${parentTag}>.`
      );
      pushTreeLine(
        state,
        depth,
        `+ <${client.tag}${elementAttrsText(client)}>`
      );
      if (server.kind === 'text' && server.text) {
        pushTreeLine(state, depth, `- ${server.text}`);
      }
    } else if (server.kind === 'element') {
      recordDetail(
        state,
        `Did not expect server HTML to contain a <${server.tag}> in <${parentTag}>.`
      );
      pushTreeLine(
        state,
        depth,
        `- <${server.tag}${elementAttrsText(server)}>`
      );
      if (client.kind === 'text' && client.text) {
        pushTreeLine(state, depth, `+ ${client.text}`);
      }
    } else {
      recordDetail(
        state,
        `Text content did not match. Server: ${JSON.stringify(
          server.text
        )} Client: ${JSON.stringify(client.text)}`
      );
      state.kinds.add('text');
      pushTreeLine(state, depth, `+ ${client.text}`);
      pushTreeLine(state, depth, `- ${server.text}`);
    }
    state.mismatch = true;
    return;
  }
  if (server.kind === 'text' && client.kind === 'text') {
    if (server.text !== client.text) {
      recordOwnerStack(state, parentTag, client, parentOwners);
      recordDetail(
        state,
        `Text content did not match. Server: ${JSON.stringify(
          server.text
        )} Client: ${JSON.stringify(client.text)}`
      );
      state.kinds.add('text');
      pushTreeLine(state, depth, `+ ${client.text}`);
      pushTreeLine(state, depth, `- ${server.text}`);
      state.mismatch = true;
    }
    return;
  }
  if (server.kind !== 'element' || client.kind !== 'element') {
    return;
  }
  if (server.tag !== client.tag) {
    state.kinds.add('structure');
    recordOwnerStack(state, client.tag, client, parentOwners);
    const hasMatchingServerChild = server.children.some(
      (child) => child.kind === 'element' && child.tag === client.tag
    );
    const hasMatchingClientChild = client.children.some(
      (child) => child.kind === 'element' && child.tag === server.tag
    );
    if (hasMatchingServerChild) {
      recordDetail(
        state,
        `Expected server HTML to contain a matching <${client.tag}> in <${parentTag}>.`
      );
    } else if (hasMatchingClientChild) {
      recordDetail(
        state,
        `Did not expect server HTML to contain a <${server.tag}> in <${parentTag}>.`
      );
    } else {
      recordDetail(
        state,
        `Expected server HTML to contain a matching <${client.tag}> in <${parentTag}>.`
      );
    }
    pushTreeLine(state, depth, `- <${server.tag}${elementAttrsText(server)}>`);
    pushTreeLine(state, depth, `+ <${client.tag}${elementAttrsText(client)}>`);
    state.mismatch = true;
    return;
  }

  const openLine = `<${client.tag}${elementAttrsText(client)}>`;
  const openIndex = state.treeLines.length;
  pushTreeLine(state, depth, openLine);
  compareAttributes(server, client, state, depth);
  if (state.mismatch && state.ownerStack === undefined) {
    recordOwnerStack(state, client.tag, client, parentOwners);
  }
  if (client.html === undefined) {
    compareChildLists(
      server.children,
      client.children,
      client.tag,
      state,
      depth + 1,
      client.owners ?? parentOwners
    );
  }
  if (state.treeLines.length === openIndex + 1 && openLine.endsWith('>')) {
    // Self-closing display for elements without children/diffs.
    state.treeLines[openIndex] =
      `${'  '.repeat(depth)}<${client.tag}${elementAttrsText(client)} />`;
  } else {
    pushTreeLine(state, depth, `</${client.tag}>`);
  }
}

function buildConsolidatedMessage(state: CompareState): string {
  let header: string;
  if (state.kinds.has('text')) {
    header =
      "Hydration failed because the server rendered text didn't match the client. As a result this tree will be regenerated on the client. This can happen if a SSR-ed Client Component used:";
  } else if (state.kinds.has('attributes') && !state.kinds.has('structure')) {
    header =
      "A tree hydrated but some attributes of the server rendered HTML didn't match the client properties. This won't be patched up. This can happen if a SSR-ed Client Component used:";
  } else {
    header =
      "Hydration failed because the server rendered HTML didn't match the client. As a result this tree will be regenerated on the client. This can happen if a SSR-ed Client Component used:";
  }
  const tree =
    state.treeLines.length > 0 ? `\n\n${state.treeLines.join('\n')}` : '';
  const details =
    state.details.length > 0
      ? `\n\nHydration mismatch details:\n${state.details
          .map((detail) => `Warning: ${detail}`)
          .join('\n')}`
      : '';
  return `${header}${HYDRATION_MISMATCH_EXPLANATION}${tree}${details}`;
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
  const state: CompareState = {
    mismatch: false,
    kinds: new Set(),
    details: [],
    treeLines: [],
  };
  if (clientVNodeSnapshots && clientVNodeSnapshots.length > 0) {
    if (compareAsElementRoot) {
      compareNodes(
        serverSnapshot,
        clientVNodeSnapshots[0] ?? null,
        serverSnapshot.kind === 'element' ? serverSnapshot.tag : 'root',
        state,
        0
      );
    } else {
      const parentTag =
        serverSnapshot.kind === 'element' ? serverSnapshot.tag : 'root';
      const serverChildren =
        serverSnapshot.kind === 'element' ? serverSnapshot.children : [];
      if (serverSnapshot.kind === 'element') {
        pushTreeLine(
          state,
          0,
          `<${serverSnapshot.tag}${elementAttrsText(serverSnapshot)}>`
        );
      }
      compareChildLists(
        serverChildren,
        clientVNodeSnapshots,
        parentTag,
        state,
        serverSnapshot.kind === 'element' ? 1 : 0
      );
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
        state,
        0
      );
    } else {
      const parentTag =
        serverSnapshot.kind === 'element' ? serverSnapshot.tag : 'body';
      const serverChildren =
        serverSnapshot.kind === 'element' ? serverSnapshot.children : [];
      const clientChildren =
        clientSnapshot.kind === 'element' ? clientSnapshot.children : [];
      compareChildLists(serverChildren, clientChildren, parentTag, state, 1);
    }
  }
  if (state.mismatch) {
    const rootName =
      serverSnapshot.kind === 'element' ? `<${serverSnapshot.tag}>` : 'root';
    const errorMessage =
      "Hydration failed because the server rendered HTML didn't match the client. (Text content does not match server-rendered HTML.)";
    const ownerStack = state.ownerStack ?? null;
    withCapturedOwnerStack(ownerStack, () => {
      console.error(buildConsolidatedMessage(state));
      console.error(
        `Warning: An error occurred during hydration. The server HTML was replaced with client content in ${rootName}.`
      );
    });
    reportRecoverable(errorMessage, options, ownerStack ?? '');
  }
  return state.mismatch;
}
