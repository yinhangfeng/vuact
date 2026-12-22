type ResourceOptions = Record<string, any>;
export interface SSRResourceState {
  headersMode: boolean;
  seen: Set<string>;
  preconnects: string[];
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

function escapeHeaderValue(value: unknown): string {
  return String(value)
    .replace(/"/g, '\\"')
    .replace(/\r/g, ' ')
    .replace(/\n/g, ' ');
}

function escapeHeaderHref(value: string): string {
  return value.replace(/[<>\r\n]/g, (char) =>
    char === '<' ? '%3C' : char === '>' ? '%3E' : ' '
  );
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

export function buildSSRResourceHeaders(
  state: SSRResourceState
): Record<string, string> {
  const parts = [
    ...state.preconnects,
    ...state.fontPreloads,
    ...state.highImagePreloads,
  ];
  return parts.length > 0 ? { Link: parts.join(', ') } : {};
}

export function renderSSRResourcePreloadTags(state: SSRResourceState): string {
  return state.preloadTags.map(renderPreloadTag).join('');
}

function getOwnerDocument(): Document | null {
  return typeof document === 'undefined' ? null : document;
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

function hasLink(doc: Document, expected: Record<string, string | null>) {
  const links = doc.querySelectorAll('link');
  for (const link of links) {
    let matches = true;
    for (const [name, value] of Object.entries(expected)) {
      const actual = link.getAttribute(name);
      if (value === null ? actual !== null : actual !== value) {
        matches = false;
        break;
      }
    }
    if (matches) {
      return true;
    }
  }
  return false;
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
  container.appendChild(link);
}

function hasStylesheet(doc: Document, href: string): boolean {
  for (const link of doc.querySelectorAll('link')) {
    if (
      link.getAttribute('rel') === 'stylesheet' &&
      link.getAttribute('href') === href
    ) {
      return true;
    }
  }
  for (const style of doc.querySelectorAll('style')) {
    if (style.getAttribute('data-href') === href) {
      return true;
    }
  }
  return false;
}

function hasAsyncScript(doc: Document, href: string): boolean {
  for (const script of doc.querySelectorAll('script')) {
    if (script.getAttribute('src') === href && script.hasAttribute('async')) {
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
  for (const link of doc.querySelectorAll('link')) {
    if (
      link.getAttribute('rel') !== 'modulepreload' ||
      link.getAttribute('href') !== href
    ) {
      continue;
    }
    const existingAs = link.getAttribute('as');
    if (as === null) {
      if (existingAs === null || existingAs === 'script' || existingAs === '') {
        return true;
      }
    } else if (existingAs === as) {
      return true;
    }
  }
  return false;
}

function hasScript(doc: Document, src: string, module: boolean): boolean {
  const scripts = doc.querySelectorAll('script');
  for (const script of scripts) {
    if (script.getAttribute('src') !== src) {
      continue;
    }
    const isModule = script.getAttribute('type') === 'module';
    if (isModule === module) {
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
  const doc = getOwnerDocument();
  if (!doc) {
    return;
  }
  const crossOrigin = options
    ? normalizeCrossOriginValue('ReactDOM.preconnect', options.crossOrigin)
    : undefined;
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
    const dedupeKey = `preload|${as}|${href}|${imageSrcSet || ''}`;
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
  const matchExpected: Record<string, string | null> = {
    rel: 'preload',
    as,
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
  setOptionalAttribute(script, 'crossorigin', crossOrigin);
  setOptionalAttribute(script, 'integrity', optionRecord?.integrity);
  setOptionalAttribute(script, 'nonce', optionRecord?.nonce);
  setOptionalAttribute(script, 'fetchpriority', optionRecord?.fetchPriority);
  container.appendChild(script);
}
