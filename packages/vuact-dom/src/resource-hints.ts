type ResourceOptions = Record<string, any>;

export interface SSRPreconnectEntry {
  rel: 'preconnect' | 'dns-prefetch';
  href: string;
  crossorigin: string | null;
}

export interface SSRResourceState {
  headersMode: boolean;
  seen: Set<string>;
  preconnects: SSRPreconnectEntry[];
  fontPreloads: string[];
  highImagePreloads: string[];
  preloadTags: Array<{ href: string; as: string; options: ResourceOptions }>;
}

export function createSSRResourceState(headersMode = false): SSRResourceState {
  return {
    headersMode,
    seen: new Set(),
    preconnects: [],
    fontPreloads: [],
    highImagePreloads: [],
    preloadTags: [],
  };
}

let activeSSRResourceState: SSRResourceState | null = null;

export function enterSSRResourceState(state: SSRResourceState): () => void {
  const previous = activeSSRResourceState;
  activeSSRResourceState = state;
  return () => {
    activeSSRResourceState = previous;
  };
}

/**
 * Optional document container for resource hints. React 19's public resource
 * hint APIs operate on the main document; document-root mounts can target an
 * isolated Document by entering it around the render pass (mirroring
 * `enterSSRResourceState`). When no container is entered the global `document`
 * is used, falling back to the entered container in non-DOM (SSR) environments.
 */
let activeDocumentContainer: Document | null = null;

export function enterDocumentContainer(doc: Document): () => void {
  const previous = activeDocumentContainer;
  activeDocumentContainer = doc;
  return () => {
    activeDocumentContainer = previous;
  };
}

function escapeHeaderValue(value: unknown): string {
  return String(value)
    .replace(/"/g, '\\"')
    .replace(/\r/g, ' ')
    .replace(/\n/g, ' ');
}

function escapeHeaderHref(value: string): string {
  return value.replace(/[<>"'\r\n]/g, (char) => {
    switch (char) {
      case '<':
        return '%3C';
      case '>':
        return '%3E';
      case '"':
        return '%22';
      case "'":
        return '%27';
      default:
        return ' ';
    }
  });
}

function buildPreloadHeader(
  href: string,
  as: string,
  options: ResourceOptions
): string {
  let header = `<${escapeHeaderHref(href)}>; rel=preload; as="${escapeHeaderValue(as)}"`;
  if (typeof options.crossOrigin === 'string' || as === 'font') {
    const crossOrigin =
      typeof options.crossOrigin === 'string' ? options.crossOrigin : '';
    header += `; crossorigin="${escapeHeaderValue(crossOrigin)}"`;
  }
  if (typeof options.integrity === 'string') {
    header += `; integrity="${escapeHeaderValue(options.integrity)}"`;
  }
  if (typeof options.type === 'string') {
    header += `; type="${escapeHeaderValue(options.type)}"`;
  }
  if (typeof options.media === 'string') {
    header += `; media="${escapeHeaderValue(options.media)}"`;
  }
  if (typeof options.fetchPriority === 'string') {
    header += `; fetchpriority="${escapeHeaderValue(options.fetchPriority)}"`;
  }
  if (typeof options.referrerPolicy === 'string') {
    header += `; referrerpolicy="${escapeHeaderValue(options.referrerPolicy)}"`;
  }
  if (typeof options.nonce === 'string') {
    header += `; nonce="${escapeHeaderValue(options.nonce)}"`;
  }
  return header;
}

function escapeHtmlAttribute(value: unknown): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function renderPreloadTag(resource: {
  href: string;
  as: string;
  options: ResourceOptions;
}): string {
  const { href, as, options } = resource;
  let attrs = ` rel="preload" as="${escapeHtmlAttribute(as)}"`;
  const hasSrcSet = as === 'image' && typeof options.imageSrcSet === 'string';
  if (!hasSrcSet) {
    attrs += ` href="${escapeHtmlAttribute(href)}"`;
  }
  if (typeof options.crossOrigin === 'string' || as === 'font') {
    const crossOrigin =
      typeof options.crossOrigin === 'string' ? options.crossOrigin : '';
    attrs += ` crossorigin="${escapeHtmlAttribute(crossOrigin)}"`;
  }
  if (typeof options.integrity === 'string') {
    attrs += ` integrity="${escapeHtmlAttribute(options.integrity)}"`;
  }
  if (typeof options.type === 'string') {
    attrs += ` type="${escapeHtmlAttribute(options.type)}"`;
  }
  if (typeof options.media === 'string') {
    attrs += ` media="${escapeHtmlAttribute(options.media)}"`;
  }
  if (typeof options.fetchPriority === 'string') {
    attrs += ` fetchpriority="${escapeHtmlAttribute(options.fetchPriority)}"`;
  }
  if (typeof options.referrerPolicy === 'string') {
    attrs += ` referrerpolicy="${escapeHtmlAttribute(options.referrerPolicy)}"`;
  }
  if (typeof options.nonce === 'string') {
    attrs += ` nonce="${escapeHtmlAttribute(options.nonce)}"`;
  }
  if (hasSrcSet) {
    attrs += ` imagesrcset="${escapeHtmlAttribute(options.imageSrcSet)}"`;
    if (typeof options.imageSizes === 'string') {
      attrs += ` imagesizes="${escapeHtmlAttribute(options.imageSizes)}"`;
    }
  }
  return `<link${attrs}/>`;
}

function renderPreconnectHeader(entry: SSRPreconnectEntry): string {
  let header = `<${escapeHeaderHref(entry.href)}>; rel=${entry.rel}`;
  if (entry.crossorigin != null) {
    header += `; crossorigin="${escapeHeaderValue(entry.crossorigin)}"`;
  }
  return header;
}

function renderPreconnectTag(entry: SSRPreconnectEntry): string {
  let attrs = ` rel="${entry.rel}" href="${escapeHtmlAttribute(entry.href)}"`;
  if (entry.crossorigin != null) {
    attrs += ` crossorigin="${escapeHtmlAttribute(entry.crossorigin)}"`;
  }
  return `<link${attrs}/>`;
}

export function buildSSRResourceHeaders(
  state: SSRResourceState
): Record<string, string> {
  const parts = [
    ...state.preconnects.map(renderPreconnectHeader),
    ...state.fontPreloads,
    ...state.highImagePreloads,
  ];
  return parts.length > 0 ? { Link: parts.join(', ') } : {};
}

export function renderSSRResourcePreloadTags(state: SSRResourceState): string {
  const preconnectTags = state.preconnects.map(renderPreconnectTag).join('');
  const preloadTags = state.preloadTags.map(renderPreloadTag).join('');
  return preconnectTags + preloadTags;
}

function getOwnerDocument(): Document | null {
  if (typeof document !== 'undefined') {
    return activeDocumentContainer ?? document;
  }
  return activeDocumentContainer;
}

function getContainer(doc: Document): Element | null {
  return doc.head || doc.documentElement;
}

function describeValueForWarning(value: unknown): string {
  if (value === undefined) {
    return '`undefined`';
  }
  if (value === null) {
    return '`null`';
  }
  if (typeof value === 'string') {
    return value === '' ? 'an empty string' : `\`${value}\``;
  }
  return `something with type "${typeof value}"`;
}

function describeValueForEnumWarning(value: unknown): string {
  if (value === undefined) {
    return '`undefined`';
  }
  if (value === null) {
    return '`null`';
  }
  if (typeof value === 'string') {
    return JSON.stringify(value);
  }
  return `something with type "${typeof value}"`;
}

function isValidHref(method: string, href: unknown): href is string {
  if (typeof href !== 'string' || href.length === 0) {
    if (__DEV__) {
      console.error(
        `${method}(): Expected the \`href\` argument (first) to be a non-empty string ` +
          `but encountered ${describeValueForWarning(href)} instead.`
      );
    }
    return false;
  }
  return true;
}

function normalizeCrossOrigin(value: unknown): string | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }
  if (value === 'use-credentials') {
    return 'use-credentials';
  }
  return '';
}

function normalizeCrossOriginAs(
  as: unknown,
  value: unknown
): string | undefined {
  if (as === 'font') {
    return '';
  }
  return normalizeCrossOrigin(value);
}

function normalizeCrossOriginValue(
  method: string,
  value: unknown,
  warnOnInvalid = false
): string | undefined {
  if (value === undefined) {
    return undefined;
  }
  if (typeof value !== 'string') {
    if (warnOnInvalid && __DEV__) {
      console.error(
        `${method}(): Expected the \`crossOrigin\` option (second argument) ` +
          `to be a string but encountered ${describeValueForWarning(value)} instead. ` +
          'Try removing this option or passing a string value instead.'
      );
    }
    return undefined;
  }
  return normalizeCrossOrigin(value);
}

function setOptionalAttribute(element: Element, name: string, value: unknown) {
  if (typeof value === 'string') {
    element.setAttribute(name, value);
  }
}

/**
 * 去重索引：按 Document 缓存已存在的资源提示，避免每次 preload 全量扫描
 * `querySelectorAll('link')`（那是 O(现有 link 数)/次，整体 O(n²)）。
 *
 * 一致性策略（无需 MutationObserver）：
 * - 缓存的 link/script/style 数量与实时 `getElementsByTagName(...).length` 不一致时，
 *   视为 DOM 被外部改动 → 整体重建一次索引（O(n)，但只在真正变化后发生）。
 * - 命中时再逐属性校验一次，防止目标元素被外部改写属性后误判为已存在。
 * - 无法归入规范属性集合的调用（自定义属性名）回退到原来的线性扫描。
 */
const LINK_KEY_ATTRS = [
  'rel',
  'as',
  'href',
  'crossorigin',
  'type',
  'media',
  'integrity',
  'fetchpriority',
  'referrerpolicy',
  'nonce',
  'imagesrcset',
  'imagesizes',
  // preinit(as:'style') 用 data-precedence 区分优先级，也纳入规范键，
  // 否则每次 preinit 样式表都要回退到线性扫描（O(n)/次）。
  'data-precedence',
] as const;

// 属性缺失 / 空串要可区分：用两个不会出现在 URL/属性值里的分隔符
const KEY_ABSENT = '\u0001';
const KEY_SEP = '\u0002';

interface DocumentHintIndex {
  primed: boolean;
  linkCount: number;
  scriptCount: number;
  styleCount: number;
  /** 规范化属性键 -> 已存在的 link 元素 */
  byKey: Map<string, Element>;
  /**
   * 其余四类都存「键 -> 元素」而不是纯字符串集合：命中时必须回到元素上验证
   * （仍连接 + 属性未被外部改写），否则「元素被移出但数量不变」会让索引
   * 报出过期的 true，进而让 preinit 漏插真正需要的 <script>。
   */
  stylesheets: Map<string, Element>;
  asyncScripts: Map<string, Element>;
  /** `${href}\u0002${as ?? none}`：modulepreload 去重 */
  modulePreloads: Map<string, Element>;
  /** `${src}\u0002${module ? 1 : 0}`：script 去重 */
  scripts: Map<string, Element>;
  /**
   * 元素数量校验只在「增删不平衡」时能发现外部改动；「删一个再加一个」
   * （脚本被替换、样式表被 hot reload 换掉）数量不变但内容变了，只靠计数
   * 会同时报出过期 true（漏插）与过期 false（重复插入）。这里用
   * MutationObserver 把任何非本模块造成的 head 变更标记为 dirty，下一次
   * 查询时整体重建，从根上消掉两类过期判定。
   */
  observer: MutationObserver | null;
  observedNode: Node | null;
  dirty: boolean;
  /** 本模块自己插入的节点，用于把自身的增删从 dirty 判定里排除。 */
  selfNodes: WeakSet<Node>;
}

const hintIndexByDocument = new WeakMap<Document, DocumentHintIndex>();

function linkKeyFromRecord(
  record: Record<string, string | null>
): string | null {
  let key = '';
  let known = 0;
  for (const name of LINK_KEY_ATTRS) {
    const value = record[name];
    if (value === undefined) {
      key += KEY_ABSENT;
    } else {
      known++;
      key += value === null ? KEY_ABSENT : value;
    }
    key += KEY_SEP;
  }
  let own = 0;
  for (const _name in record) {
    own++;
  }
  // 调用方传了规范集合之外的属性名：无法用索引判定，交给线性扫描
  return own === known ? key : null;
}

function linkKeyFromElement(link: Element): string {
  let key = '';
  for (const name of LINK_KEY_ATTRS) {
    const value = link.getAttribute(name);
    key += value === null ? KEY_ABSENT : value;
    key += KEY_SEP;
  }
  return key;
}

function linkMatches(
  link: Element,
  expected: Record<string, string | null>
): boolean {
  for (const name in expected) {
    const value = expected[name];
    const actual = link.getAttribute(name);
    if (value === null ? actual !== null : actual !== value) {
      return false;
    }
  }
  return true;
}

/** modulepreload 的 `as` 语义：缺省/null 与 'script'/'' 视为同一类。 */
function modulePreloadAsMatches(existingAs: string | null, as: string | null) {
  if (as === null) {
    return existingAs === null || existingAs === 'script' || existingAs === '';
  }
  return existingAs === as;
}

function addModulePreloadKeys(
  index: DocumentHintIndex,
  href: string,
  as: string | null,
  element: Element
) {
  if (as === null || as === '' || as === 'script') {
    index.modulePreloads.set(href + KEY_SEP + 'none', element);
  }
  index.modulePreloads.set(href + KEY_SEP + (as ?? 'none'), element);
}

/**
 * 元素是否还在文档里。缺 `isConnected` 的运行环境（老 jsdom / 极简 DOM 实现）
 * 退化为「只按属性校验」。
 */
function isConnectedElement(element: Element): boolean {
  const connected = (element as Element & { isConnected?: boolean })
    .isConnected;
  return connected === undefined ? true : connected;
}

function rebuildHintIndex(doc: Document, index: DocumentHintIndex) {
  index.byKey.clear();
  index.stylesheets.clear();
  index.asyncScripts.clear();
  index.modulePreloads.clear();
  index.scripts.clear();
  const links = doc.getElementsByTagName('link');
  for (let i = 0; i < links.length; i++) {
    const link = links[i];
    const key = linkKeyFromElement(link);
    if (!index.byKey.has(key)) {
      index.byKey.set(key, link);
    }
    const rel = link.getAttribute('rel');
    if (rel === 'stylesheet') {
      const href = link.getAttribute('href');
      if (href && !index.stylesheets.has(href)) {
        index.stylesheets.set(href, link);
      }
    } else if (rel === 'modulepreload') {
      const href = link.getAttribute('href');
      if (href) {
        addModulePreloadKeys(index, href, link.getAttribute('as'), link);
      }
    }
  }
  const styles = doc.getElementsByTagName('style');
  for (let i = 0; i < styles.length; i++) {
    const href = styles[i].getAttribute('data-href');
    if (href && !index.stylesheets.has(href)) {
      index.stylesheets.set(href, styles[i]);
    }
  }
  const scripts = doc.getElementsByTagName('script');
  for (let i = 0; i < scripts.length; i++) {
    const script = scripts[i];
    const src = script.getAttribute('src');
    if (!src) {
      continue;
    }
    if (script.hasAttribute('async') && !index.asyncScripts.has(src)) {
      index.asyncScripts.set(src, script);
    }
    const scriptKey =
      src + KEY_SEP + (script.getAttribute('type') === 'module' ? '1' : '0');
    if (!index.scripts.has(scriptKey)) {
      index.scripts.set(scriptKey, script);
    }
  }
  index.linkCount = links.length;
  index.scriptCount = scripts.length;
  index.styleCount = styles.length;
  index.primed = true;
}

/** 把本模块即将插入的节点登记为 self node（其增删不触发索引失效）。 */
function registerSelfNode(doc: Document, node: Node) {
  hintIndexByDocument.get(doc)?.selfNodes.add(node);
}

/**
 * 观察容器上的变更：外部 append/remove/replace 元素、或改写 link/script 的
 * 关键属性时，把索引标记为 dirty（延迟到下次查询再重建，避免在每次 DOM
 * 变更里同步重建）。本模块自己的插入通过 `selfNodes` 排除。
 */
function installHintObserver(doc: Document, index: DocumentHintIndex) {
  const container = getContainer(doc);
  const Observer: typeof MutationObserver | undefined = (globalThis as any)
    .MutationObserver;
  if (!container || typeof Observer !== 'function') {
    index.observer = null;
    index.observedNode = null;
    return;
  }
  if (index.observedNode === container) {
    return;
  }
  index.observer?.disconnect();
  const observer = new Observer((records) => {
    for (let i = 0; i < records.length; i++) {
      const record = records[i];
      if (record.type === 'attributes') {
        const target = record.target;
        if (!index.selfNodes.has(target)) {
          index.dirty = true;
          return;
        }
        continue;
      }
      const added = record.addedNodes;
      let foreign = false;
      for (let j = 0; j < added.length; j++) {
        if (!index.selfNodes.has(added[j])) {
          foreign = true;
          break;
        }
      }
      if (!foreign) {
        const removed = record.removedNodes;
        for (let j = 0; j < removed.length; j++) {
          if (!index.selfNodes.has(removed[j])) {
            foreign = true;
            break;
          }
        }
      }
      if (foreign) {
        index.dirty = true;
        return;
      }
    }
  });
  observer.observe(container, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: [
      'rel',
      'href',
      'as',
      'crossorigin',
      'type',
      'media',
      'integrity',
      'fetchpriority',
      'referrerpolicy',
      'nonce',
      'imagesrcset',
      'imagesizes',
      'data-precedence',
      'data-href',
      'src',
      'async',
    ],
  });
  index.observer = observer;
  index.observedNode = container;
  // 刚装上的观察器不覆盖历史变更：保守起见立即标记一次，让下次查询重建。
  index.dirty = true;
}

function getHintIndex(doc: Document): DocumentHintIndex {
  let index = hintIndexByDocument.get(doc);
  if (!index) {
    index = {
      primed: false,
      linkCount: -1,
      scriptCount: -1,
      styleCount: -1,
      byKey: new Map(),
      stylesheets: new Map(),
      asyncScripts: new Map(),
      modulePreloads: new Map(),
      scripts: new Map(),
      observer: null,
      observedNode: null,
      dirty: false,
      selfNodes: new WeakSet(),
    };
    hintIndexByDocument.set(doc, index);
  }
  installHintObserver(doc, index);
  const linkCount = doc.getElementsByTagName('link').length;
  const scriptCount = doc.getElementsByTagName('script').length;
  const styleCount = doc.getElementsByTagName('style').length;
  if (
    !index.primed ||
    index.dirty ||
    linkCount !== index.linkCount ||
    scriptCount !== index.scriptCount ||
    styleCount !== index.styleCount
  ) {
    rebuildHintIndex(doc, index);
    index.dirty = false;
  }
  return index;
}

/**
 * 兜底扫描：只在「索引命中但元素已失效」这条罕见路径上调用，保持与
 * 改造前 `querySelectorAll` 完全一致的判定语义。
 */
function scanLinksFor(
  doc: Document,
  match: (link: Element) => boolean
): Element | null {
  const links = doc.getElementsByTagName('link');
  for (let i = 0; i < links.length; i++) {
    if (match(links[i])) {
      return links[i];
    }
  }
  return null;
}

function scanScriptsFor(
  doc: Document,
  match: (script: Element) => boolean
): Element | null {
  const scripts = doc.getElementsByTagName('script');
  for (let i = 0; i < scripts.length; i++) {
    if (match(scripts[i])) {
      return scripts[i];
    }
  }
  return null;
}

function hasLink(doc: Document, expected: Record<string, string | null>) {
  const key = linkKeyFromRecord(expected);
  if (key !== null) {
    const index = getHintIndex(doc);
    const existing = index.byKey.get(key);
    if (!existing) {
      return false;
    }
    if (isConnectedElement(existing) && linkMatches(existing, expected)) {
      return true;
    }
    // 目标元素被移出文档或属性被外部改写：先按它的现状重新入索引，
    // 再回退一次线性扫描确认是否另有等价元素，最后才判定为「不存在」。
    index.byKey.delete(key);
    const currentKey = linkKeyFromElement(existing);
    if (!index.byKey.has(currentKey)) {
      index.byKey.set(currentKey, existing);
    }
    const fallback = scanLinksFor(doc, (link) => linkMatches(link, expected));
    if (fallback) {
      const fallbackKey = linkKeyFromElement(fallback);
      if (!index.byKey.has(fallbackKey)) {
        index.byKey.set(fallbackKey, fallback);
      }
      return true;
    }
    return false;
  }
  // 自定义属性组合：回退到线性扫描，保持语义完整
  return scanLinksFor(doc, (link) => linkMatches(link, expected)) !== null;
}

function appendLink(
  doc: Document,
  expected: Record<string, string | null>,
  matchExpected: Record<string, string | null> = expected
) {
  if (hasLink(doc, matchExpected)) {
    return;
  }
  const container = getContainer(doc);
  if (!container) {
    return;
  }
  const link = doc.createElement('link');
  for (const [name, value] of Object.entries(expected)) {
    if (value !== null) {
      link.setAttribute(name, value);
    }
  }
  // 增量维护索引，避免下一次调用因为 link 数量变化而整体重建
  const index = hintIndexByDocument.get(doc);
  if (index) {
    index.selfNodes.add(link);
  }
  container.appendChild(link);
  if (index && index.primed) {
    const key = linkKeyFromRecord(matchExpected);
    if (key !== null && !index.byKey.has(key)) {
      index.byKey.set(key, link);
    }
    const rel = link.getAttribute('rel');
    if (rel === 'stylesheet') {
      const href = link.getAttribute('href');
      if (href) {
        index.stylesheets.set(href, link);
      }
    } else if (rel === 'modulepreload') {
      const href = link.getAttribute('href');
      if (href) {
        addModulePreloadKeys(index, href, link.getAttribute('as'), link);
      }
    }
    index.linkCount = doc.getElementsByTagName('link').length;
  }
}

function hasStylesheet(doc: Document, href: string): boolean {
  const index = getHintIndex(doc);
  const found = index.stylesheets.get(href);
  if (found) {
    if (
      isConnectedElement(found) &&
      (found.getAttribute('rel') === 'stylesheet'
        ? found.getAttribute('href') === href
        : found.getAttribute('data-href') === href)
    ) {
      return true;
    }
    index.stylesheets.delete(href);
    // 只有「曾经命中但已失效」这条罕见路径才回退扫描，普通未命中保持 O(1)
    const fallback = scanLinksFor(
      doc,
      (link) =>
        link.getAttribute('rel') === 'stylesheet' &&
        link.getAttribute('href') === href
    );
    if (fallback) {
      index.stylesheets.set(href, fallback);
      return true;
    }
    const styles = doc.getElementsByTagName('style');
    for (let i = 0; i < styles.length; i++) {
      if (styles[i].getAttribute('data-href') === href) {
        index.stylesheets.set(href, styles[i]);
        return true;
      }
    }
  }
  return false;
}

function hasAsyncScript(doc: Document, href: string): boolean {
  const index = getHintIndex(doc);
  const found = index.asyncScripts.get(href);
  if (found) {
    if (
      isConnectedElement(found) &&
      found.getAttribute('src') === href &&
      found.hasAttribute('async')
    ) {
      return true;
    }
    index.asyncScripts.delete(href);
    const fallback = scanScriptsFor(
      doc,
      (script) =>
        script.getAttribute('src') === href && script.hasAttribute('async')
    );
    if (fallback) {
      index.asyncScripts.set(href, fallback);
      return true;
    }
  }
  return false;
}

function hasModulePreload(
  doc: Document,
  href: string,
  as: string | null
): boolean {
  const index = getHintIndex(doc);
  const key = href + KEY_SEP + (as ?? 'none');
  const found = index.modulePreloads.get(key);
  if (found) {
    if (
      isConnectedElement(found) &&
      found.getAttribute('rel') === 'modulepreload' &&
      found.getAttribute('href') === href &&
      modulePreloadAsMatches(found.getAttribute('as'), as)
    ) {
      return true;
    }
    index.modulePreloads.delete(key);
    const fallback = scanLinksFor(
      doc,
      (link) =>
        link.getAttribute('rel') === 'modulepreload' &&
        link.getAttribute('href') === href &&
        modulePreloadAsMatches(link.getAttribute('as'), as)
    );
    if (fallback) {
      addModulePreloadKeys(index, href, fallback.getAttribute('as'), fallback);
      return true;
    }
  }
  return false;
}

function hasScript(doc: Document, src: string, module: boolean): boolean {
  const index = getHintIndex(doc);
  const key = src + KEY_SEP + (module ? '1' : '0');
  const found = index.scripts.get(key);
  if (found) {
    if (
      isConnectedElement(found) &&
      found.getAttribute('src') === src &&
      (found.getAttribute('type') === 'module') === module
    ) {
      return true;
    }
    index.scripts.delete(key);
    const fallback = scanScriptsFor(
      doc,
      (script) =>
        script.getAttribute('src') === src &&
        (script.getAttribute('type') === 'module') === module
    );
    if (fallback) {
      index.scripts.set(key, fallback);
      return true;
    }
  }
  return false;
}

export function prefetchDNS(href: string) {
  if (__DEV__) {
    if (typeof href !== 'string' || !href) {
      console.error(
        'ReactDOM.prefetchDNS(): Expected the `href` argument (first) to be a non-empty string but encountered ' +
          `${describeValueForWarning(href)} instead.`
      );
    } else if (arguments.length > 1) {
      const options = arguments[1];
      if (
        typeof options === 'object' &&
        options !== null &&
        Object.prototype.hasOwnProperty.call(options, 'crossOrigin')
      ) {
        console.error(
          'ReactDOM.prefetchDNS(): Expected only one argument, `href`, but encountered ' +
            `${describeValueForEnumWarning(options)} as a second argument instead. ` +
            'This argument is reserved for future options and is currently disallowed. ' +
            'It looks like the you are attempting to set a crossOrigin property for this DNS lookup hint. ' +
            'Browsers do not perform DNS queries using CORS and setting this attribute ' +
            'on the resource hint has no effect. Try calling ReactDOM.prefetchDNS() with just ' +
            'a single string argument, `href`.'
        );
      } else {
        console.error(
          'ReactDOM.prefetchDNS(): Expected only one argument, `href`, but encountered ' +
            `${describeValueForEnumWarning(options)} as a second argument instead. ` +
            'This argument is reserved for future options and is currently disallowed. ' +
            'Try calling ReactDOM.prefetchDNS() with just a single string argument, `href`.'
        );
      }
    }
  }
  if (typeof href !== 'string' || !href) {
    return;
  }
  const ssrResources = activeSSRResourceState;
  if (ssrResources) {
    // DNS-prefetch has no CORS option; dedupe by rel + href.
    const dedupeKey = `dns-prefetch|${href}`;
    if (!ssrResources.seen.has(dedupeKey)) {
      ssrResources.seen.add(dedupeKey);
      ssrResources.preconnects.push({
        rel: 'dns-prefetch',
        href,
        crossorigin: null,
      });
    }
    return;
  }
  const doc = getOwnerDocument();
  if (!doc) {
    return;
  }
  appendLink(doc, {
    rel: 'dns-prefetch',
    href,
  });
}

export function preconnect(href: string, options?: { crossOrigin?: string }) {
  if (__DEV__) {
    if (typeof href !== 'string' || !href) {
      console.error(
        'ReactDOM.preconnect(): Expected the `href` argument (first) to be a non-empty string but encountered ' +
          `${describeValueForWarning(href)} instead.`
      );
    } else if (options != null && typeof options !== 'object') {
      console.error(
        'ReactDOM.preconnect(): Expected the `options` argument (second) to be an object but encountered ' +
          `${describeValueForEnumWarning(options)} instead. The only supported option at this time is ` +
          '`crossOrigin` which accepts a string.'
      );
    } else if (options != null && typeof options.crossOrigin !== 'string') {
      console.error(
        'ReactDOM.preconnect(): Expected the `crossOrigin` option (second argument) ' +
          'to be a string but encountered ' +
          `${describeValueForWarning(options.crossOrigin)} instead. ` +
          'Try removing this option or passing a string value instead.'
      );
    }
  }
  if (typeof href !== 'string' || !href) {
    return;
  }
  const crossOrigin = options
    ? normalizeCrossOriginValue('ReactDOM.preconnect', options.crossOrigin)
    : undefined;
  const ssrResources = activeSSRResourceState;
  if (ssrResources) {
    // Dedupe by rel + href + normalized crossOrigin so the same origin with a
    // different CORS mode is emitted separately.
    const dedupeKey = `preconnect|${href}|${crossOrigin ?? ''}`;
    if (!ssrResources.seen.has(dedupeKey)) {
      ssrResources.seen.add(dedupeKey);
      ssrResources.preconnects.push({
        rel: 'preconnect',
        href,
        crossorigin: crossOrigin ?? null,
      });
    }
    return;
  }
  const doc = getOwnerDocument();
  if (!doc) {
    return;
  }
  appendLink(doc, {
    rel: 'preconnect',
    href,
    crossorigin: crossOrigin ?? null,
  });
}

export function preload(href: string, options: ResourceOptions) {
  if (__DEV__) {
    let encountered = '';
    if (typeof href !== 'string' || !href) {
      encountered += ` The \`href\` argument encountered was ${describeValueForWarning(
        href
      )}.`;
    }
    if (options == null || typeof options !== 'object') {
      encountered += ` The \`options\` argument encountered was ${describeValueForWarning(
        options
      )}.`;
    } else if (typeof options.as !== 'string' || !options.as) {
      encountered += ` The \`as\` option encountered was ${describeValueForWarning(
        options.as
      )}.`;
    }
    if (encountered) {
      console.error(
        'ReactDOM.preload(): Expected two arguments, a non-empty `href` string and an ' +
          '`options` object with an `as` property valid for a `<link rel="preload" as="..." />` tag.' +
          encountered
      );
    }
  }
  if (
    typeof href !== 'string' ||
    !href ||
    options == null ||
    typeof options !== 'object' ||
    typeof options.as !== 'string' ||
    !options.as
  ) {
    return;
  }
  const as = options.as;

  const imageSrcSet =
    as === 'image' && typeof options.imageSrcSet === 'string'
      ? options.imageSrcSet
      : null;
  if (
    as === 'image' &&
    (href.startsWith('data:') ||
      (imageSrcSet !== null && imageSrcSet.startsWith('data:')))
  ) {
    return;
  }

  const ssrResources = activeSSRResourceState;
  if (ssrResources) {
    // Dedupe key includes every distinguishing attribute so two preloads of
    // the same href with different media/type/integrity/nonce/fetchpriority
    // are not collapsed into one.
    const optionalKey = [
      options.type,
      options.media,
      options.integrity,
      options.nonce,
      options.fetchPriority,
      options.referrerPolicy,
    ]
      .map((value) => (typeof value === 'string' ? value : ''))
      .join('|');
    const dedupeKey = `preload|${as}|${href}|${imageSrcSet || ''}|${optionalKey}`;
    if (ssrResources.seen.has(dedupeKey)) {
      return;
    }
    ssrResources.seen.add(dedupeKey);
    if (ssrResources.headersMode) {
      const header = buildPreloadHeader(href, as, options);
      if (as === 'font') {
        ssrResources.fontPreloads.push(header);
        return;
      }
      if (
        as === 'image' &&
        options.fetchPriority === 'high' &&
        imageSrcSet === null
      ) {
        ssrResources.highImagePreloads.push(header);
        return;
      }
    }
    ssrResources.preloadTags.push({ href, as, options });
    return;
  }

  const doc = getOwnerDocument();
  if (!doc) {
    return;
  }
  const crossOrigin = normalizeCrossOriginAs(as, options.crossOrigin);
  if (as === 'style' && hasStylesheet(doc, href)) {
    return;
  }
  if (as === 'script' && hasAsyncScript(doc, href)) {
    return;
  }
  // Safari ignores imageSrcSet if href is also present on preload links, so
  // match React and omit href when an image source set is provided.
  const expected: Record<string, string | null> = {
    rel: 'preload',
    as,
    href: imageSrcSet !== null ? null : href,
    crossorigin: crossOrigin ?? null,
    type: typeof options.type === 'string' ? options.type : null,
    media: typeof options.media === 'string' ? options.media : null,
    integrity: typeof options.integrity === 'string' ? options.integrity : null,
    fetchpriority:
      typeof options.fetchPriority === 'string' ? options.fetchPriority : null,
    referrerpolicy:
      typeof options.referrerPolicy === 'string'
        ? options.referrerPolicy
        : null,
    nonce: typeof options.nonce === 'string' ? options.nonce : null,
    imagesrcset: imageSrcSet,
    imagesizes:
      imageSrcSet !== null && typeof options.imageSizes === 'string'
        ? options.imageSizes
        : null,
  };
  // The match probe must agree on every distinguishing attribute, not just
  // rel/as/href; otherwise a preload with a different media or integrity
  // would be wrongly treated as a duplicate of an existing link.
  const matchExpected: Record<string, string | null> = {
    rel: 'preload',
    as,
    crossorigin: crossOrigin ?? null,
    type: expected.type,
    media: expected.media,
    integrity: expected.integrity,
    fetchpriority: expected.fetchpriority,
    referrerpolicy: expected.referrerpolicy,
    nonce: expected.nonce,
  };
  if (as === 'image' && imageSrcSet !== null) {
    matchExpected.imagesrcset = imageSrcSet;
    if (typeof options.imageSizes === 'string') {
      matchExpected.imagesizes = options.imageSizes;
    }
  } else {
    matchExpected.href = href;
  }
  appendLink(doc, expected, matchExpected);
}

export function preloadModule(href: string, options?: ResourceOptions) {
  if (__DEV__) {
    let encountered = '';
    if (typeof href !== 'string' || !href) {
      encountered += ` The \`href\` argument encountered was ${describeValueForWarning(
        href
      )}.`;
    }
    if (options !== undefined && typeof options !== 'object') {
      encountered += ` The \`options\` argument encountered was ${describeValueForWarning(
        options
      )}.`;
    } else if (
      options &&
      typeof options === 'object' &&
      'as' in options &&
      typeof options.as !== 'string'
    ) {
      encountered += ` The \`as\` option encountered was ${describeValueForWarning(
        options.as
      )}.`;
    }
    if (encountered) {
      console.error(
        'ReactDOM.preloadModule(): Expected two arguments, a non-empty `href` string and, optionally, ' +
          'an `options` object with an `as` property valid for a `<link rel="modulepreload" as="..." />` tag.' +
          encountered
      );
    }
  }
  if (typeof href !== 'string' || !href) {
    return;
  }
  const doc = getOwnerDocument();
  if (!doc) {
    return;
  }
  const hasOptions = options !== undefined && options !== null;
  const optionRecord = hasOptions && typeof options === 'object' ? options : {};
  const as = hasOptions ? optionRecord.as : undefined;
  const normalizedAs = typeof as === 'string' && as !== 'script' ? as : null;
  if (
    (normalizedAs === null ||
      normalizedAs === 'serviceworker' ||
      normalizedAs === 'sharedworker' ||
      normalizedAs === 'worker') &&
    hasAsyncScript(doc, href)
  ) {
    return;
  }
  if (hasModulePreload(doc, href, normalizedAs)) {
    return;
  }
  const crossOrigin = hasOptions
    ? normalizeCrossOriginAs(as, optionRecord.crossOrigin)
    : undefined;
  appendLink(doc, {
    rel: 'modulepreload',
    href,
    as: normalizedAs,
    crossorigin: crossOrigin ?? null,
    integrity:
      typeof optionRecord.integrity === 'string'
        ? optionRecord.integrity
        : null,
    fetchpriority:
      typeof optionRecord.fetchPriority === 'string'
        ? optionRecord.fetchPriority
        : null,
    nonce: typeof optionRecord.nonce === 'string' ? optionRecord.nonce : null,
    referrerpolicy:
      typeof optionRecord.referrerPolicy === 'string'
        ? optionRecord.referrerPolicy
        : null,
    type: typeof optionRecord.type === 'string' ? optionRecord.type : null,
    media: typeof optionRecord.media === 'string' ? optionRecord.media : null,
  });
}

export function preinit(href: string, options?: ResourceOptions) {
  if (__DEV__) {
    if (typeof href !== 'string' || !href) {
      console.error(
        'ReactDOM.preinit(): Expected the `href` argument (first) to be a non-empty string ' +
          `but encountered ${describeValueForWarning(href)} instead.`
      );
    } else if (options == null || typeof options !== 'object') {
      console.error(
        'ReactDOM.preinit(): Expected the `options` argument (second) to be an object with an `as` ' +
          'property describing the type of resource to be preinitialized but encountered ' +
          `${describeValueForEnumWarning(options)} instead.`
      );
    } else if (options.as !== 'style' && options.as !== 'script') {
      console.error(
        'ReactDOM.preinit(): Expected the `as` property in the `options` argument (second) to contain ' +
          'a valid value describing the type of resource to be preinitialized but encountered ' +
          `${describeValueForEnumWarning(options.as)} instead. ` +
          'Valid values for `as` are "style" and "script".'
      );
    }
  }
  if (
    typeof href !== 'string' ||
    !href ||
    !options ||
    typeof options !== 'object' ||
    (options.as !== 'style' && options.as !== 'script')
  ) {
    return;
  }
  const as = options.as;
  const doc = getOwnerDocument();
  if (!doc) {
    return;
  }
  if (as === 'style') {
    const crossOrigin = normalizeCrossOriginAs(as, options.crossOrigin);
    const matchExpected: Record<string, string | null> = {
      rel: 'stylesheet',
      href,
      'data-precedence':
        typeof options.precedence === 'string' ? options.precedence : 'default',
      crossorigin: crossOrigin ?? null,
      integrity:
        typeof options.integrity === 'string' ? options.integrity : null,
      nonce: typeof options.nonce === 'string' ? options.nonce : null,
      media: typeof options.media === 'string' ? options.media : null,
      fetchpriority:
        typeof options.fetchPriority === 'string'
          ? options.fetchPriority
          : null,
    };
    appendLink(doc, matchExpected);
    return;
  }

  const container = getContainer(doc);
  if (!container || hasScript(doc, href, false)) {
    return;
  }
  const script = doc.createElement('script');
  script.setAttribute('src', href);
  script.setAttribute('async', '');
  registerSelfNode(doc, script);
  setOptionalAttribute(
    script,
    'crossorigin',
    normalizeCrossOriginAs(as, options.crossOrigin)
  );
  setOptionalAttribute(script, 'integrity', options.integrity);
  setOptionalAttribute(script, 'nonce', options.nonce);
  setOptionalAttribute(script, 'fetchpriority', options.fetchPriority);
  container.appendChild(script);
}

export function preinitModule(href: string, options?: ResourceOptions) {
  if (__DEV__) {
    let encountered = '';
    if (typeof href !== 'string' || !href) {
      encountered += ` The \`href\` argument encountered was ${describeValueForWarning(
        href
      )}.`;
    }
    if (options !== undefined && typeof options !== 'object') {
      encountered += ` The \`options\` argument encountered was ${describeValueForWarning(
        options
      )}.`;
    } else if (
      options &&
      typeof options === 'object' &&
      'as' in options &&
      options.as !== 'script'
    ) {
      encountered += ` The \`as\` option encountered was ${describeValueForEnumWarning(
        options.as
      )}.`;
    }
    if (encountered) {
      console.error(
        'ReactDOM.preinitModule(): Expected up to two arguments, a non-empty `href` ' +
          'string and, optionally, an `options` object with a valid `as` property.' +
          encountered
      );
    }
  }
  if (typeof href !== 'string' || !href) {
    return;
  }
  const doc = getOwnerDocument();
  if (!doc) {
    return;
  }
  if (options !== undefined && options !== null) {
    if (typeof options !== 'object') {
      return;
    }
    if (options.as != null && options.as !== 'script') {
      return;
    }
  }
  const optionRecord =
    options && typeof options === 'object' ? options : undefined;
  const crossOrigin = optionRecord
    ? normalizeCrossOriginAs(optionRecord.as, optionRecord.crossOrigin)
    : undefined;
  const container = getContainer(doc);
  if (!container || hasScript(doc, href, true)) {
    return;
  }
  const script = doc.createElement('script');
  script.setAttribute('type', 'module');
  script.setAttribute('src', href);
  script.setAttribute('async', '');
  registerSelfNode(doc, script);
  setOptionalAttribute(script, 'crossorigin', crossOrigin);
  setOptionalAttribute(script, 'integrity', optionRecord?.integrity);
  setOptionalAttribute(script, 'nonce', optionRecord?.nonce);
  setOptionalAttribute(script, 'fetchpriority', optionRecord?.fetchPriority);
  container.appendChild(script);
}
