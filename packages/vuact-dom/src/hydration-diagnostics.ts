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
      suppressHydrationWarning?: boolean;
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
  const parts: string[] = [];
  for (const key of Object.keys(value)) {
    const cssValue = styleValueToCss(key, value[key]);
    if (cssValue === undefined) {
      continue;
    }
    const cssName = key
      .replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)
      .replace(/^ms-/, '-ms-');
    parts.push(`${cssName}: ${cssValue}`);
  }
  return parts.join('; ');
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
      rawKey.startsWith('on')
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

export type ClientDisplayNode =
  | {
      kind: 'text';
      text: string;
      snapshot: Extract<SnapshotNode, { kind: 'text' }>;
    }
  | {
      kind: 'element';
      tag: string;
      props: Record<string, unknown>;
      snapshot: Extract<SnapshotNode, { kind: 'element' }>;
      children: ClientDisplayNode[];
    }
  | {
      kind: 'component';
      name: string;
      props: Record<string, unknown>;
      children: ClientDisplayNode[];
    };

export interface VNodeHydrationArtifacts {
  snapshots: SnapshotNode[];
  display: ClientDisplayNode[];
}

export interface SuppressedHostArtifact {
  snapshot: Extract<SnapshotNode, { kind: 'element' }>;
  el: Element | null;
}

const SPECIAL_DISPLAY_PROPS = new Set([
  'children',
  'key',
  'ref',
  'suppressHydrationWarning',
  'suppressContentEditableWarning',
]);

function sanitizeDisplayProps(props: any): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (!props || typeof props !== 'object') {
    return out;
  }
  for (const key of Object.keys(props)) {
    if (SPECIAL_DISPLAY_PROPS.has(key) || key.startsWith('__')) {
      continue;
    }
    out[key] = props[key];
  }
  return out;
}

function getVNodeRawReactProps(vnode: any): Record<string, unknown> | null {
  if (
    vnode &&
    vnode.__vuactReactProps &&
    typeof vnode.__vuactReactProps === 'object'
  ) {
    return vnode.__vuactReactProps;
  }
  const elementProps = vnode?.props?.$element?.props;
  if (elementProps && typeof elementProps === 'object') {
    return elementProps;
  }
  return null;
}

function deriveReactPropsFromVueProps(props: any): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (!props || typeof props !== 'object') {
    return out;
  }
  for (const key of Object.keys(props)) {
    if (
      key === 'children' ||
      key === 'ref' ||
      key === 'key' ||
      key.startsWith('__') ||
      key.startsWith('onVnode') ||
      key === 'onUpdate:modelValue'
    ) {
      continue;
    }
    if (key === 'class') {
      out.className = props[key];
    } else if (key === 'for') {
      out.htmlFor = props[key];
    } else if (key === 'innerHTML') {
      out.dangerouslySetInnerHTML = { __html: props[key] };
    } else {
      out[key] = props[key];
    }
  }
  return out;
}

function getHostDisplayProps(
  vnode: any,
  override?: Record<string, unknown> | null
): Record<string, unknown> {
  if (override) {
    return sanitizeDisplayProps(override);
  }
  const raw = getVNodeRawReactProps(vnode);
  if (raw) {
    return sanitizeDisplayProps(raw);
  }
  return sanitizeDisplayProps(deriveReactPropsFromVueProps(vnode.props));
}

function getComponentRawProps(vnode: any): Record<string, unknown> {
  const raw = getVNodeRawReactProps(vnode);
  if (raw) {
    return sanitizeDisplayProps(raw);
  }
  return sanitizeDisplayProps(deriveReactPropsFromVueProps(vnode.props));
}

function getDisplayComponentName(vnode: any): string | null {
  const type = vnode?.type;
  if (!type || typeof type === 'string' || typeof type === 'symbol') {
    return null;
  }
  const rawName = type.displayName || type.name || type.__name;
  if (typeof rawName !== 'string' || rawName === '') {
    return null;
  }
  if (rawName === 'VuactActivity') {
    return 'Activity';
  }
  if (
    rawName === 'VuactLegacyHidden' ||
    rawName === 'VuactViewTransition' ||
    rawName.startsWith('Vuact')
  ) {
    return null;
  }
  return rawName;
}

function isMetadataWrapperName(vnode: any): boolean {
  const type = vnode?.type;
  const rawName =
    type && typeof type === 'object' ? type.displayName || type.name : null;
  return typeof rawName === 'string' && rawName.startsWith('VuactMetadata');
}

function collectVNodeHydrationArtifactsInternal(
  vnode: any,
  seen: WeakSet<object>,
  owners: string[] = [],
  rawPropsOverride?: Record<string, unknown> | null,
  suppressedHosts?: SuppressedHostArtifact[]
): VNodeHydrationArtifacts {
  const empty: VNodeHydrationArtifacts = { snapshots: [], display: [] };
  if (vnode == null || typeof vnode === 'boolean') {
    return empty;
  }
  const ownerSnapshot = owners.length > 0 ? [...owners] : undefined;
  if (typeof vnode === 'string' || typeof vnode === 'number') {
    const text = String(vnode);
    if (text === '') {
      return empty;
    }
    const snapshot: Extract<SnapshotNode, { kind: 'text' }> = {
      kind: 'text',
      text,
      owners: ownerSnapshot,
    };
    return {
      snapshots: [snapshot],
      display: [{ kind: 'text', text, snapshot }],
    };
  }
  if (Array.isArray(vnode)) {
    const result: VNodeHydrationArtifacts = { snapshots: [], display: [] };
    for (const child of vnode) {
      const childResult = collectVNodeHydrationArtifactsInternal(
        child,
        seen,
        owners,
        rawPropsOverride,
        suppressedHosts
      );
      result.snapshots.push(...childResult.snapshots);
      result.display.push(...childResult.display);
    }
    return result;
  }
  if (typeof vnode !== 'object') {
    return empty;
  }
  if (seen.has(vnode)) {
    return empty;
  }
  seen.add(vnode);
  const type = vnode.type;
  const typeDesc = typeof type === 'symbol' ? String(type) : '';
  if (typeDesc.includes('Comment') || typeDesc.includes('v-cmt')) {
    return empty;
  }
  if (typeDesc.includes('Text') || typeDesc.includes('v-txt')) {
    const text = String(vnode.children ?? '');
    if (text === '') {
      return empty;
    }
    const snapshot: Extract<SnapshotNode, { kind: 'text' }> = {
      kind: 'text',
      text,
      owners: ownerSnapshot,
    };
    return {
      snapshots: [snapshot],
      display: [{ kind: 'text', text, snapshot }],
    };
  }
  if (typeof type === 'string') {
    const childArtifacts: VNodeHydrationArtifacts = {
      snapshots: [],
      display: [],
    };
    const rawChildren = vnode.children;
    const rawHtml = getVNodeInnerHTML(vnode.props);
    if (rawHtml !== undefined) {
      // dangerouslySetInnerHTML owns the element's children.
    } else if (
      typeof rawChildren === 'string' ||
      typeof rawChildren === 'number'
    ) {
      const text = String(rawChildren);
      if (text !== '') {
        const textSnapshot: Extract<SnapshotNode, { kind: 'text' }> = {
          kind: 'text',
          text,
          owners: ownerSnapshot,
        };
        const textDisplay: ClientDisplayNode = {
          kind: 'text',
          text,
          snapshot: textSnapshot,
        };
        childArtifacts.snapshots.push(textSnapshot);
        childArtifacts.display.push(textDisplay);
      }
    } else if (rawChildren != null) {
      const nested = collectVNodeHydrationArtifactsInternal(
        rawChildren,
        seen,
        owners,
        rawPropsOverride,
        suppressedHosts
      );
      childArtifacts.snapshots.push(...nested.snapshots);
      childArtifacts.display.push(...nested.display);
    }
    const rawReactProps =
      rawPropsOverride ?? getVNodeRawReactProps(vnode) ?? undefined;
    const snapshot: Extract<SnapshotNode, { kind: 'element' }> = {
      kind: 'element',
      tag: type.toLowerCase(),
      attrs: vnodePropsToAttrs(vnode.props),
      children: childArtifacts.snapshots,
      html: rawHtml,
      owners: ownerSnapshot,
      suppressHydrationWarning:
        rawReactProps?.suppressHydrationWarning === true,
    };
    if (snapshot.suppressHydrationWarning) {
      suppressedHosts?.push({
        snapshot,
        el: ((vnode as any).el as Element | null) ?? null,
      });
    }
    const display: ClientDisplayNode = {
      kind: 'element',
      tag: snapshot.tag,
      props: getHostDisplayProps(vnode, rawPropsOverride),
      snapshot,
      children: childArtifacts.display,
    };
    return { snapshots: [snapshot], display: [display] };
  }
  if (
    (type as any)?.__vuactAnchorlessFragment === true ||
    typeDesc.includes('Fragment') ||
    typeDesc.includes('v-fgt')
  ) {
    return collectVNodeHydrationArtifactsInternal(
      vnode.children,
      seen,
      owners,
      rawPropsOverride,
      suppressedHosts
    );
  }
  if (typeDesc.includes('Teleport')) {
    return collectVNodeHydrationArtifactsInternal(
      vnode.children,
      seen,
      owners,
      rawPropsOverride,
      suppressedHosts
    );
  }
  // Component vnode: descend into the rendered subtree.
  if (vnode.component) {
    const componentName = getDisplayComponentName(vnode);
    const rawProps = getComponentRawProps(vnode);
    if (componentName === 'Suspense' && rawProps.noFallback === true) {
      return collectVNodeHydrationArtifactsInternal(
        vnode.component.subTree,
        seen,
        owners,
        rawPropsOverride,
        suppressedHosts
      );
    }
    const isMetadata = isMetadataWrapperName(vnode);
    const childArtifacts = collectVNodeHydrationArtifactsInternal(
      vnode.component.subTree,
      seen,
      componentName ? [...owners, componentName] : owners,
      isMetadata ? rawProps : rawPropsOverride,
      suppressedHosts
    );
    const displayChildren = childArtifacts.display;
    if (componentName && !isMetadata) {
      return {
        snapshots: childArtifacts.snapshots,
        display: [
          {
            kind: 'component',
            name: componentName,
            props: rawProps,
            children: displayChildren,
          },
        ],
      };
    }
    return {
      snapshots: childArtifacts.snapshots,
      display: displayChildren,
    };
  }
  return empty;
}

export function captureVNodeHydrationArtifacts(
  vnode: any,
  suppressedHosts?: SuppressedHostArtifact[]
): VNodeHydrationArtifacts {
  return collectVNodeHydrationArtifactsInternal(
    vnode,
    new WeakSet(),
    [],
    null,
    suppressedHosts
  );
}

export function captureVNodeHydrationSnapshots(vnode: any): SnapshotNode[] {
  return captureVNodeHydrationArtifacts(vnode).snapshots;
}

function formatPropValue(value: string | undefined): string {
  return value === undefined ? 'null' : JSON.stringify(value);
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
  if (client.suppressHydrationWarning) {
    return;
  }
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
    if (
      clientValue === undefined &&
      serverValue !== undefined &&
      rawName.startsWith('vt-')
    ) {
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
  parentOwners?: string[],
  parentSuppressHydrationWarning = false
) {
  if (
    parentSuppressHydrationWarning &&
    serverChildren.length === 0 &&
    clientChildren.length === 1 &&
    clientChildren[0].kind === 'text'
  ) {
    // React suppresses the warning for a client-only single text child when
    // the server rendered no text at all for a suppressHydrationWarning host.
    return;
  }
  if (
    parentSuppressHydrationWarning &&
    serverChildren.some((child) => child.kind === 'text') &&
    clientChildren.some((child) => child.kind === 'text')
  ) {
    // suppressHydrationWarning suppresses text-node content/count differences
    // when both trees have text children, but still validates element
    // insertion/deletion.
    const serverElements = serverChildren.filter(
      (child) => child.kind !== 'text'
    );
    const clientElements = clientChildren.filter(
      (child) => child.kind !== 'text'
    );
    for (const op of alignChildren(serverElements, clientElements)) {
      compareNodes(
        op.server,
        op.client,
        parentTag,
        state,
        depth,
        parentOwners,
        parentSuppressHydrationWarning
      );
    }
    return;
  }
  for (const op of alignChildren(serverChildren, clientChildren)) {
    compareNodes(
      op.server,
      op.client,
      parentTag,
      state,
      depth,
      parentOwners,
      parentSuppressHydrationWarning
    );
  }
}

function compareNodes(
  server: SnapshotNode | null,
  client: SnapshotNode | null,
  parentTag: string,
  state: CompareState,
  depth: number,
  parentOwners?: string[],
  parentSuppressHydrationWarning = false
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
      if (parentSuppressHydrationWarning) {
        return;
      }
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
      client.owners ?? parentOwners,
      client.suppressHydrationWarning === true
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

const MAX_ROW_LENGTH = 120;
const NEEDS_ESCAPING = /["'&<>\n\t]|^\s|\s$/;

function diffIndentation(indent: number): string {
  return '  ' + '  '.repeat(indent);
}

function added(indent: number): string {
  return '+ ' + '  '.repeat(indent);
}

function removed(indent: number): string {
  return '- ' + '  '.repeat(indent);
}

function objectName(object: unknown): string {
  const name = Object.prototype.toString.call(object);
  return name.replace(/^\[object (.*)\]$/, (_match, name) => name);
}

function reactElementTypeName(value: any): string | null {
  if (!value || typeof value !== 'object' || value.$$typeof == null) {
    return null;
  }
  const type = value.type;
  if (typeof type === 'string') {
    return type;
  }
  if (typeof type === 'function') {
    return type.displayName || type.name || null;
  }
  if (type && typeof type === 'object') {
    if (typeof type.render === 'function') {
      return type.render.displayName || type.render.name || null;
    }
    return type.displayName || type.name || null;
  }
  return null;
}

function describeTextNode(content: string, maxLength: number): string {
  if (NEEDS_ESCAPING.test(content)) {
    const encoded = JSON.stringify(content);
    if (encoded.length > maxLength - 2) {
      if (maxLength < 8) {
        return '{"..."}';
      }
      return '{' + encoded.slice(0, maxLength - 7) + '..."}';
    }
    return '{' + encoded + '}';
  }
  if (content.length > maxLength) {
    if (maxLength < 5) {
      return '{"..."}';
    }
    return content.slice(0, maxLength - 3) + '...';
  }
  return content;
}

function describeTextDiff(
  clientText: string,
  serverProps: string | null | undefined,
  indent: number
): string {
  const maxLength = MAX_ROW_LENGTH - indent * 2;
  if (serverProps === null) {
    return added(indent) + describeTextNode(clientText, maxLength) + '\n';
  }
  if (typeof serverProps === 'string') {
    let serverText = serverProps;
    let firstDiff = 0;
    for (
      ;
      firstDiff < serverText.length && firstDiff < clientText.length;
      firstDiff++
    ) {
      if (
        serverText.charCodeAt(firstDiff) !== clientText.charCodeAt(firstDiff)
      ) {
        break;
      }
    }
    if (firstDiff > maxLength - 8 && firstDiff > 10) {
      clientText = '...' + clientText.slice(firstDiff - 8);
      serverText = '...' + serverText.slice(firstDiff - 8);
    }
    return (
      added(indent) +
      describeTextNode(clientText, maxLength) +
      '\n' +
      removed(indent) +
      describeTextNode(serverText, maxLength) +
      '\n'
    );
  }
  return (
    diffIndentation(indent) + describeTextNode(clientText, maxLength) + '\n'
  );
}

function describeValue(value: unknown, maxLength: number): string {
  switch (typeof value) {
    case 'string': {
      const encoded = JSON.stringify(value);
      if (encoded.length > maxLength) {
        if (maxLength < 5) {
          return '"..."';
        }
        return encoded.slice(0, maxLength - 4) + '..."';
      }
      return encoded;
    }
    case 'object': {
      if (value === null) {
        return 'null';
      }
      if (Array.isArray(value)) {
        return '[...]';
      }
      const elementName = reactElementTypeName(value);
      if (elementName !== null) {
        return elementName ? '<' + elementName + '>' : '<...>';
      }
      const name = objectName(value);
      if (name === 'Object') {
        let properties = '';
        let remaining = maxLength - 2;
        const object = value as Record<string, unknown>;
        for (const originalKey in object) {
          if (!Object.prototype.hasOwnProperty.call(object, originalKey)) {
            continue;
          }
          let key = originalKey;
          const jsonKey = JSON.stringify(key);
          if (jsonKey !== '"' + key + '"') {
            key = jsonKey;
          }
          remaining -= key.length - 2;
          const propValue = describeValue(
            object[originalKey],
            remaining < 15 ? remaining : 15
          );
          remaining -= propValue.length;
          if (remaining < 0) {
            properties += properties === '' ? '...' : ', ...';
            break;
          }
          properties += (properties === '' ? '' : ',') + key + ':' + propValue;
        }
        return '{' + properties + '}';
      }
      return name;
    }
    case 'function': {
      const fn = value as Function;
      return fn.name ? 'function ' + fn.name : 'function';
    }
    default:
      return String(value);
  }
}

function describePropValue(value: unknown, maxLength: number): string {
  if (typeof value === 'string' && !NEEDS_ESCAPING.test(value)) {
    if (value.length > maxLength - 2) {
      if (maxLength < 5) {
        return '"..."';
      }
      return '"' + value.slice(0, maxLength - 5) + '..."';
    }
    return '"' + value + '"';
  }
  return '{' + describeValue(value, maxLength - 2) + '}';
}

function describeCollapsedElement(
  type: string,
  props: Record<string, unknown>,
  indent: number
): string {
  let maxLength = MAX_ROW_LENGTH - indent * 2 - type.length - 2;
  let content = '';
  for (const propName in props) {
    if (!Object.prototype.hasOwnProperty.call(props, propName)) {
      continue;
    }
    if (propName === 'children') {
      continue;
    }
    const propValue = describePropValue(props[propName], 15);
    maxLength -= propName.length + propValue.length + 2;
    if (maxLength < 0) {
      content += ' ...';
      break;
    }
    content += ' ' + propName + '=' + propValue;
  }
  return diffIndentation(indent) + '<' + type + content + '>\n';
}

function describeExpandedElement(
  type: string,
  props: Record<string, unknown>,
  rowPrefix: string
): string {
  let remainingRowLength = MAX_ROW_LENGTH - rowPrefix.length - type.length;
  const properties: string[] = [];
  for (const propName in props) {
    if (!Object.prototype.hasOwnProperty.call(props, propName)) {
      continue;
    }
    if (propName === 'children') {
      continue;
    }
    const maxLength = MAX_ROW_LENGTH - rowPrefix.length - propName.length - 1;
    const propValue = describePropValue(props[propName], maxLength);
    remainingRowLength -= propName.length + propValue.length + 2;
    properties.push(propName + '=' + propValue);
  }
  if (properties.length === 0) {
    return rowPrefix + '<' + type + '>\n';
  }
  if (remainingRowLength > 0) {
    return rowPrefix + '<' + type + ' ' + properties.join(' ') + '>\n';
  }
  return (
    rowPrefix +
    '<' +
    type +
    '\n' +
    rowPrefix +
    '  ' +
    properties.join('\n' + rowPrefix + '  ') +
    '\n' +
    rowPrefix +
    '>\n'
  );
}

function describePropertiesDiff(
  clientObject: Record<string, unknown>,
  serverObject: Record<string, unknown>,
  indent: number
): string {
  let properties = '';
  const remainingServerProperties: Record<string, unknown> = {
    ...serverObject,
  };
  for (const propName in clientObject) {
    if (!Object.prototype.hasOwnProperty.call(clientObject, propName)) {
      continue;
    }
    delete remainingServerProperties[propName];
    const maxLength = MAX_ROW_LENGTH - indent * 2 - propName.length - 2;
    const clientPropValue = describeValue(clientObject[propName], maxLength);
    if (Object.prototype.hasOwnProperty.call(serverObject, propName)) {
      const serverPropValue = describeValue(serverObject[propName], maxLength);
      properties += added(indent) + propName + ': ' + clientPropValue + '\n';
      properties += removed(indent) + propName + ': ' + serverPropValue + '\n';
    } else {
      properties += added(indent) + propName + ': ' + clientPropValue + '\n';
    }
  }
  for (const propName in remainingServerProperties) {
    if (
      !Object.prototype.hasOwnProperty.call(remainingServerProperties, propName)
    ) {
      continue;
    }
    const maxLength = MAX_ROW_LENGTH - indent * 2 - propName.length - 2;
    const serverPropValue = describeValue(
      remainingServerProperties[propName],
      maxLength
    );
    properties += removed(indent) + propName + ': ' + serverPropValue + '\n';
  }
  return properties;
}

function describeElementDiff(
  type: string,
  clientProps: Record<string, unknown>,
  serverProps: Record<string, unknown>,
  indent: number
): string {
  let content = '';
  const serverPropNames = new Map<string, string>();
  for (const propName in serverProps) {
    if (!Object.prototype.hasOwnProperty.call(serverProps, propName)) {
      continue;
    }
    serverPropNames.set(propName.toLowerCase(), propName);
  }
  if (serverPropNames.size === 1 && serverPropNames.has('children')) {
    content += describeExpandedElement(
      type,
      clientProps,
      diffIndentation(indent)
    );
  } else {
    for (const propName in clientProps) {
      if (!Object.prototype.hasOwnProperty.call(clientProps, propName)) {
        continue;
      }
      if (propName === 'children') {
        continue;
      }
      const maxLength = MAX_ROW_LENGTH - (indent + 1) * 2 - propName.length - 1;
      const serverPropName = serverPropNames.get(propName.toLowerCase());
      if (serverPropName !== undefined) {
        serverPropNames.delete(propName.toLowerCase());
        const clientValue = clientProps[propName];
        const serverValue = serverProps[serverPropName];
        const clientPropValue = describePropValue(clientValue, maxLength);
        const serverPropValue = describePropValue(serverValue, maxLength);
        if (
          typeof clientValue === 'object' &&
          clientValue !== null &&
          typeof serverValue === 'object' &&
          serverValue !== null &&
          objectName(clientValue) === 'Object' &&
          objectName(serverValue) === 'Object' &&
          (Object.keys(clientValue).length > 2 ||
            Object.keys(serverValue).length > 2 ||
            clientPropValue.indexOf('...') > -1 ||
            serverPropValue.indexOf('...') > -1)
        ) {
          content +=
            diffIndentation(indent + 1) +
            propName +
            '={{\n' +
            describePropertiesDiff(
              clientValue as Record<string, unknown>,
              serverValue as Record<string, unknown>,
              indent + 2
            ) +
            diffIndentation(indent + 1) +
            '}}\n';
        } else {
          content +=
            added(indent + 1) + propName + '=' + clientPropValue + '\n';
          content +=
            removed(indent + 1) + propName + '=' + serverPropValue + '\n';
        }
      } else {
        content +=
          diffIndentation(indent + 1) +
          propName +
          '=' +
          describePropValue(clientProps[propName], maxLength) +
          '\n';
      }
    }
    serverPropNames.forEach((propName) => {
      if (propName === 'children') {
        return;
      }
      const maxLength = MAX_ROW_LENGTH - (indent + 1) * 2 - propName.length - 1;
      content +=
        removed(indent + 1) +
        propName +
        '=' +
        describePropValue(serverProps[propName], maxLength) +
        '\n';
    });
    if (content === '') {
      content = diffIndentation(indent) + '<' + type + '>\n';
    } else {
      content =
        diffIndentation(indent) +
        '<' +
        type +
        '\n' +
        content +
        diffIndentation(indent) +
        '>\n';
    }
  }
  const serverChildren = serverProps.children;
  const clientChildren = clientProps.children;
  if (
    typeof serverChildren === 'string' ||
    typeof serverChildren === 'number' ||
    typeof serverChildren === 'bigint'
  ) {
    const serverText = '' + serverChildren;
    let clientText = '';
    if (
      typeof clientChildren === 'string' ||
      typeof clientChildren === 'number' ||
      typeof clientChildren === 'bigint'
    ) {
      clientText = '' + clientChildren;
    }
    content += describeTextDiff(clientText, serverText, indent + 1);
  } else if (
    typeof clientChildren === 'string' ||
    typeof clientChildren === 'number' ||
    typeof clientChildren === 'bigint'
  ) {
    if (serverChildren == null) {
      content += describeTextDiff('' + clientChildren, null, indent + 1);
    } else {
      content += describeTextDiff('' + clientChildren, undefined, indent + 1);
    }
  }
  return content;
}

const UNITLESS_STYLE_PROPS = new Set([
  'animationIterationCount',
  'aspectRatio',
  'borderImageOutset',
  'borderImageSlice',
  'borderImageWidth',
  'boxFlex',
  'boxFlexGroup',
  'boxOrdinalGroup',
  'columnCount',
  'columns',
  'flex',
  'flexGrow',
  'flexPositive',
  'flexShrink',
  'flexNegative',
  'flexOrder',
  'gridArea',
  'gridRow',
  'gridRowEnd',
  'gridRowSpan',
  'gridRowStart',
  'gridColumn',
  'gridColumnEnd',
  'gridColumnSpan',
  'gridColumnStart',
  'fontWeight',
  'lineClamp',
  'lineHeight',
  'opacity',
  'order',
  'orphans',
  'scale',
  'tabSize',
  'widows',
  'zIndex',
  'zoom',
  'fillOpacity',
  'floodOpacity',
  'stopOpacity',
  'strokeDasharray',
  'strokeDashoffset',
  'strokeMiterlimit',
  'strokeOpacity',
  'strokeWidth',
]);

function camelCaseStyleName(name: string): string {
  if (name.startsWith('--')) {
    return name;
  }
  return name.replace(/-([a-z])/g, (_match, char) => char.toUpperCase());
}

function parseStyleAttr(value: string): Record<string, string> {
  const style: Record<string, string> = {};
  for (const part of value.split(';')) {
    const colon = part.indexOf(':');
    if (colon === -1) {
      continue;
    }
    const name = part.slice(0, colon).trim();
    const rawValue = part.slice(colon + 1).trim();
    if (!name || rawValue === '') {
      continue;
    }
    style[camelCaseStyleName(name)] = rawValue;
  }
  return style;
}

/**
 * Shared numeric/unitless resolution so the vnode style serializer
 * (`serializeVNodeStyle`) and the server snapshot normalizer
 * (`normalizeStyleObject`) agree on when a `px` suffix is appended. Keys in
 * `UNITLESS_STYLE_PROPS` and CSS custom properties (`--*`) keep their raw
 * numeric value; everything else gets a `px` suffix.
 */
function styleValueToCss(key: string, value: unknown): string | undefined {
  if (value == null || value === false || value === '') {
    return undefined;
  }
  if (typeof value === 'number' && value !== 0) {
    if (!UNITLESS_STYLE_PROPS.has(key) && !key.startsWith('--')) {
      return `${value}px`;
    }
  }
  return String(value).trim();
}

function normalizeStyleObject(
  style: Record<string, unknown> | null | undefined
): Record<string, string> {
  const normalized: Record<string, string> = {};
  if (!style || typeof style !== 'object') {
    return normalized;
  }
  for (const key of Object.keys(style)) {
    const cssValue = styleValueToCss(key, (style as any)[key]);
    if (cssValue !== undefined) {
      normalized[key] = cssValue;
    }
  }
  return normalized;
}

export function serverPropsFromSnapshot(
  element: Extract<SnapshotNode, { kind: 'element' }>
): Record<string, unknown> {
  const props: Record<string, unknown> = {};
  for (const attrName of Object.keys(element.attrs)) {
    const key = ATTR_PROP_NAMES[attrName] ?? attrName;
    const raw = element.attrs[attrName];
    if (attrName === 'style') {
      props.style = parseStyleAttr(raw);
    } else {
      props[key] = raw;
    }
  }
  return props;
}

function isEventLikeProp(name: string, value: unknown): boolean {
  return /^on[A-Z]/.test(name) && typeof value === 'function';
}

function hydrationScalarEqual(clientValue: unknown, serverValue: unknown) {
  if (clientValue === serverValue) {
    return true;
  }
  if (
    typeof clientValue === 'number' &&
    String(clientValue) === String(serverValue)
  ) {
    return true;
  }
  if (typeof clientValue === 'boolean') {
    if (clientValue === false) {
      return serverValue === undefined || serverValue === null;
    }
    if (clientValue === true) {
      return (
        serverValue === '' || serverValue === 'true' || serverValue === true
      );
    }
  }
  if (typeof clientValue === 'string' && typeof serverValue === 'string') {
    return clientValue === serverValue;
  }
  if (clientValue == null) {
    return serverValue == null;
  }
  return String(clientValue) === String(serverValue);
}

function computeHydrationPropDifferences(
  clientProps: Record<string, unknown>,
  server: Extract<SnapshotNode, { kind: 'element' }>
): Record<string, unknown> {
  const differences: Record<string, unknown> = {};
  const serverProps = serverPropsFromSnapshot(server);
  const handledClientProps = new Set<string>();

  if (clientProps.dangerouslySetInnerHTML != null) {
    handledClientProps.add('dangerouslySetInnerHTML');
    const clientHtmlRaw = clientProps.dangerouslySetInnerHTML as any;
    const clientHtml =
      typeof clientHtmlRaw?.__html === 'string' ? clientHtmlRaw.__html : '';
    const serverHtml =
      server.rawHtml !== undefined
        ? server.rawHtml
        : server.html !== undefined
          ? server.html
          : server.children.map(serializeSnapshotNode).join('');
    if (clientHtml !== serverHtml) {
      differences.dangerouslySetInnerHTML = { __html: serverHtml };
    }
  }

  for (const key of Object.keys(clientProps)) {
    if (key === 'children' || handledClientProps.has(key)) {
      continue;
    }
    const clientValue = clientProps[key];
    if (
      isEventLikeProp(key, clientValue) ||
      typeof clientValue === 'function'
    ) {
      continue;
    }
    if (key === 'style') {
      const serverStyle = (serverProps.style ?? {}) as Record<string, unknown>;
      const clientStyle = normalizeStyleObject(
        clientValue as Record<string, unknown>
      );
      const normalizedServer = normalizeStyleObject(serverStyle);
      if (JSON.stringify(clientStyle) !== JSON.stringify(normalizedServer)) {
        differences.style = serverStyle;
      }
      continue;
    }
    const hasServer = Object.prototype.hasOwnProperty.call(serverProps, key);
    if (!hasServer) {
      if (clientValue == null || clientValue === false) {
        continue;
      }
      // Props that generally don't render server attributes in tests still
      // count as differences when the client explicitly renders them.
      if (typeof clientValue === 'object') {
        continue;
      }
      differences[key] = null;
      continue;
    }
    const serverValue = serverProps[key];
    if (!hydrationScalarEqual(clientValue, serverValue)) {
      differences[key] = serverValue;
    }
  }

  for (const key of Object.keys(serverProps)) {
    if (handledClientProps.has(key)) {
      continue;
    }
    if (Object.prototype.hasOwnProperty.call(clientProps, key)) {
      continue;
    }
    if (key === 'style') {
      const serverStyle = serverProps.style as Record<string, unknown>;
      if (Object.keys(normalizeStyleObject(serverStyle)).length > 0) {
        differences.style = serverStyle;
      }
      continue;
    }
    differences[key] = serverProps[key];
  }
  return differences;
}

function collectDisplayLeaves(
  nodes: ClientDisplayNode[]
): Array<Extract<ClientDisplayNode, { kind: 'element' | 'text' }>> {
  const leaves: Array<
    Extract<ClientDisplayNode, { kind: 'element' | 'text' }>
  > = [];
  const visit = (node: ClientDisplayNode) => {
    if (node.kind === 'component') {
      node.children.forEach(visit);
    } else {
      leaves.push(node);
    }
  };
  nodes.forEach(visit);
  return leaves;
}

function appendBlock(lines: string[], block: string): void {
  if (!block) {
    return;
  }
  for (const line of block.replace(/\n$/, '').split('\n')) {
    lines.push(line);
  }
}

interface DisplayRenderResult {
  lines: string[];
  mismatch: boolean;
  contextName?: string;
  contextKind?: 'component' | 'element';
}

function renderDisplayTextNode(
  node: Extract<ClientDisplayNode, { kind: 'text' }>,
  op: ChildAlignOp | undefined,
  depth: number,
  parentSuppress: boolean
): DisplayRenderResult {
  const server = op?.server ?? null;
  if (!server) {
    return {
      lines: appendBlockLines(describeTextDiff(node.text, null, depth)),
      mismatch: true,
    };
  }
  if (server.kind === 'element') {
    return {
      lines: [
        ...appendBlockLines(describeTextDiff(node.text, null, depth)),
        ...appendBlockLines(
          describeExpandedElement(
            server.tag,
            serverPropsFromSnapshot(server),
            removed(depth)
          )
        ),
      ],
      mismatch: true,
    };
  }
  if (server.text === node.text) {
    return { lines: [], mismatch: false };
  }
  if (parentSuppress) {
    return { lines: [], mismatch: false };
  }
  return {
    lines: appendBlockLines(describeTextDiff(node.text, server.text, depth)),
    mismatch: true,
  };
}

function appendBlockLines(block: string): string[] {
  const lines: string[] = [];
  appendBlock(lines, block);
  return lines;
}

function renderDisplayElementNode(
  node: Extract<ClientDisplayNode, { kind: 'element' }>,
  op: ChildAlignOp | undefined,
  depth: number
): DisplayRenderResult {
  const server = op?.server ?? null;
  if (!server) {
    return {
      lines: appendBlockLines(
        describeExpandedElement(node.tag, node.props, added(depth))
      ),
      mismatch: true,
      contextName: node.tag,
      contextKind: 'element',
    };
  }
  if (server.kind !== 'element') {
    return {
      lines: [
        ...appendBlockLines(
          describeExpandedElement(node.tag, node.props, added(depth))
        ),
        ...appendBlockLines(describeTextDiff('', server.text, depth)),
      ],
      mismatch: true,
      contextName: node.tag,
      contextKind: 'element',
    };
  }
  if (server.tag !== node.tag) {
    return {
      lines: [
        ...appendBlockLines(
          describeExpandedElement(
            server.tag,
            serverPropsFromSnapshot(server),
            removed(depth)
          )
        ),
        ...appendBlockLines(
          describeExpandedElement(node.tag, node.props, added(depth))
        ),
      ],
      mismatch: true,
      contextName: node.tag,
      contextKind: 'element',
    };
  }
  const suppress = node.snapshot.suppressHydrationWarning === true;
  const differences = suppress
    ? {}
    : computeHydrationPropDifferences(node.props, server);
  const differenceKeys = Object.keys(differences);
  const selfMismatch = differenceKeys.length > 0;

  let childLines: string[] = [];
  let childMismatch = false;
  if (node.snapshot.html === undefined) {
    const leaves = collectDisplayLeaves(node.children);
    const suppressSingleClientText =
      node.snapshot.suppressHydrationWarning === true &&
      server.children.length === 0 &&
      leaves.length === 1 &&
      leaves[0].kind === 'text';
    if (!suppressSingleClientText) {
      const childResult = renderDisplayListWithServerChildren(
        node.children,
        server.children,
        depth + 1,
        suppress
      );
      childLines = childResult.lines;
      childMismatch = childResult.mismatch;
    }
  }
  const mismatch = selfMismatch || childMismatch;
  if (!mismatch) {
    return {
      lines: [],
      mismatch: false,
      contextName: node.tag,
      contextKind: 'element',
    };
  }
  const lines: string[] = [];
  if (selfMismatch) {
    // describeElementDiff prints props that are not in the differences map as
    // equal lines, matching React's clientProps/serverDifferences output.
    appendBlock(
      lines,
      describeElementDiff(node.tag, node.props, differences, depth)
    );
  } else {
    appendBlock(lines, describeCollapsedElement(node.tag, node.props, depth));
  }
  lines.push(...childLines);
  return {
    lines,
    mismatch: true,
    contextName: node.tag,
    contextKind: 'element',
  };
}

function renderDisplayNode(
  node: Extract<ClientDisplayNode, { kind: 'element' | 'text' }>,
  op: ChildAlignOp | undefined,
  depth: number,
  parentSuppress: boolean
): DisplayRenderResult {
  if (node.kind === 'text') {
    return renderDisplayTextNode(node, op, depth, parentSuppress);
  }
  return renderDisplayElementNode(node, op, depth);
}

function renderDisplayNodesWithOps(
  nodes: ClientDisplayNode[],
  ops: ChildAlignOp[],
  depth: number,
  parentSuppress: boolean
): DisplayRenderResult {
  const leafOpIndex = new Map<SnapshotNode, number>();
  ops.forEach((op, index) => {
    if (op.client) {
      leafOpIndex.set(op.client, index);
    }
  });
  const itemResults: Array<DisplayRenderResult & { serverOnly?: boolean }> = [];
  let cursor = 0;
  const emitServerOnlyUntil = (endIndex: number) => {
    while (cursor < endIndex) {
      const op = ops[cursor++];
      if (!op.server) {
        continue;
      }
      if (op.server.kind === 'element') {
        itemResults.push({
          lines: appendBlockLines(
            describeExpandedElement(
              op.server.tag,
              serverPropsFromSnapshot(op.server),
              removed(depth)
            )
          ),
          mismatch: true,
          serverOnly: true,
        });
      } else if (op.server.text) {
        itemResults.push({
          lines: appendBlockLines(describeTextDiff('', op.server.text, depth)),
          mismatch: true,
          serverOnly: true,
        });
      }
    }
  };

  for (const node of nodes) {
    const nodeLeaves = collectDisplayLeaves(
      node.kind === 'component' ? node.children : [node]
    );
    const opIndices = nodeLeaves
      .map((leaf) => leafOpIndex.get(leaf.snapshot))
      .filter((index): index is number => index !== undefined)
      .sort((a, b) => a - b);
    if (opIndices.length === 0) {
      // A component with no rendered leaves cannot contain a hydration diff.
      continue;
    }
    const start = opIndices[0];
    const end = opIndices[opIndices.length - 1];
    emitServerOnlyUntil(start);
    const slice = ops.slice(start, end + 1);
    let result: DisplayRenderResult;
    if (node.kind === 'component') {
      const childResult = renderDisplayNodesWithOps(
        node.children,
        slice,
        depth + 1,
        parentSuppress
      );
      if (childResult.mismatch) {
        const componentLine = appendBlockLines(
          describeExpandedElement(node.name, node.props, diffIndentation(depth))
        );
        result = {
          lines: [...componentLine, ...childResult.lines],
          mismatch: true,
          contextName: node.name,
          contextKind: 'component',
        };
      } else {
        result = {
          lines: [],
          mismatch: false,
          contextName: node.name,
          contextKind: 'component',
        };
      }
    } else {
      result = renderDisplayNode(node, ops[start], depth, parentSuppress);
    }
    itemResults.push(result);
    cursor = end + 1;
  }
  emitServerOnlyUntil(ops.length);

  const anyMismatch = itemResults.some((item) => item.mismatch);
  if (!anyMismatch) {
    return { lines: [], mismatch: false };
  }
  const lines: string[] = [];
  let seenMismatch = false;
  let lastMismatchIndex = -1;
  itemResults.forEach((item, index) => {
    if (item.mismatch) {
      lastMismatchIndex = index;
    }
  });
  itemResults.forEach((item, index) => {
    if (item.mismatch) {
      lines.push(...item.lines);
      seenMismatch = true;
      return;
    }
    if (!seenMismatch && index < lastMismatchIndex) {
      const name = item.contextName;
      if (name) {
        lines.push(diffIndentation(depth) + '<' + name + '>');
      }
    } else if (seenMismatch && index > lastMismatchIndex) {
      // Remaining matched client children are elided after the mismatch.
    }
  });
  if (lastMismatchIndex >= 0 && lastMismatchIndex < itemResults.length - 1) {
    lines.push(diffIndentation(depth) + '...');
  }
  return { lines, mismatch: true };
}

function renderDisplayListWithServerChildren(
  nodes: ClientDisplayNode[],
  serverChildren: SnapshotNode[],
  depth: number,
  parentSuppress: boolean
): DisplayRenderResult {
  const leaves = collectDisplayLeaves(nodes);
  const leafSnapshots = leaves.map((leaf) => leaf.snapshot);
  const ops = alignChildren(serverChildren, leafSnapshots);
  return renderDisplayNodesWithOps(nodes, ops, depth, parentSuppress);
}

export function formatHydrationDisplayDiff(
  serverSnapshot: SnapshotNode,
  display: ClientDisplayNode[],
  compareAsElementRoot = false
): string | null {
  let result: DisplayRenderResult;
  if (compareAsElementRoot && serverSnapshot.kind === 'element') {
    const leaves = collectDisplayLeaves(display);
    if (leaves.length === 1 && leaves[0].kind === 'element') {
      result = renderDisplayElementNode(
        leaves[0],
        { server: serverSnapshot, client: leaves[0].snapshot },
        0
      );
    } else {
      result = renderDisplayListWithServerChildren(
        display,
        serverSnapshot.children,
        0,
        false
      );
    }
  } else {
    const serverChildren =
      serverSnapshot.kind === 'element' ? serverSnapshot.children : [];
    result = renderDisplayListWithServerChildren(
      display,
      serverChildren,
      0,
      false
    );
  }
  return result.lines.length > 0 ? result.lines.join('\n') : null;
}

function buildConsolidatedMessage(
  state: CompareState,
  formattedTree?: string | null
): string {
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
  const tree = formattedTree
    ? `\n\n${formattedTree}`
    : state.treeLines.length > 0
      ? `\n\n${state.treeLines.join('\n')}`
      : '';
  const details =
    state.details.length > 0
      ? `\n\nHydration mismatch details:\n${state.details
          .map((detail) => `Warning: ${detail}`)
          .join('\n')}`
      : '';
  return `${header}${HYDRATION_MISMATCH_EXPLANATION}${tree}${details}`;
}

/**
 * Whether hydration mismatch diagnostics are active.
 *
 * Diagnostics capture a full client-side snapshot of the hydrated tree
 * (`querySelectorAll('*')` + per-element `_$vuact` bookkeeping) and diff it
 * against the server snapshot, which is by far the most expensive part of a
 * hydration in this package. It is therefore a development-time facility:
 *
 * - default: enabled only when `process.env.NODE_ENV === 'development'`
 *   (production defaults to off so hydration stays on the cheap path);
 * - `VUACT_HYDRATION_DIAGNOSTICS=1` forces it on (e.g. production staging
 *   builds that want recoverable-error details);
 * - `VUACT_DISABLE_HYDRATION_DIAGNOSTICS=1` forces it off and wins over both;
 * - browser bundles without a `process` shim can opt in through the global
 *   `__VUACT_HYDRATION_DIAGNOSTICS__ = true` flag.
 */
export function isHydrationDiagnosticsEnabled(): boolean {
  const g = globalThis as any;
  const env = g.process?.env as Record<string, string | undefined> | undefined;
  // 强制关闭优先于一切（含 SSR 与浏览器）。
  if (env?.VUACT_DISABLE_HYDRATION_DIAGNOSTICS === '1') {
    return false;
  }
  // 不依赖 process 的显式开关：浏览器包/打包器注入 process 空心对象时也能用。
  if (g.__VUACT_HYDRATION_DIAGNOSTICS__ === true) {
    return true;
  }
  if (env?.VUACT_HYDRATION_DIAGNOSTICS === '1') {
    return true;
  }
  // 默认仅开发环境开启；没有 process（浏览器运行时）时默认关闭。
  return env?.NODE_ENV === 'development';
}
export const diagnosticsEnabled = isHydrationDiagnosticsEnabled;

export function reportHydrationMismatches(
  serverSnapshot: SnapshotNode | null,
  container: Node,
  options?: VuactRootErrorOptions,
  clientVNodeSnapshots?: SnapshotNode[],
  compareAsElementRoot = false,
  clientDisplayTree?: ClientDisplayNode[]
): boolean {
  if (!isHydrationDiagnosticsEnabled() || !serverSnapshot) {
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
    const ownerStack = state.ownerStack ?? null;
    const recoverable = state.kinds.has('text') || state.kinds.has('structure');
    const formattedTree =
      clientDisplayTree && clientDisplayTree.length > 0
        ? formatHydrationDisplayDiff(
            serverSnapshot,
            clientDisplayTree,
            compareAsElementRoot
          )
        : null;
    const message = buildConsolidatedMessage(state, formattedTree);
    if (!recoverable) {
      // Attribute-only hydration mismatches do not discard the server tree.
      // React logs a warning (with the diff attached) and leaves recovery to
      // the caller's normal client update path.
      withCapturedOwnerStack(ownerStack, () => {
        console.error(message);
      });
    } else {
      const error = new Error(message);
      if (options?.onRecoverableError) {
        withCapturedOwnerStack(ownerStack, () => {
          try {
            options.onRecoverableError!(error, {
              componentStack: ownerStack ?? '',
            });
          } catch (callbackError) {
            console.error(callbackError);
          }
        });
      } else {
        withCapturedOwnerStack(ownerStack, () => {
          console.error(error);
        });
      }
    }
  }
  return state.mismatch;
}
