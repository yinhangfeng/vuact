const VALID_PRELOAD_AS = new Set([
  'audio',
  'document',
  'embed',
  'fetch',
  'font',
  'image',
  'object',
  'script',
  'style',
  'track',
  'video',
  'worker',
]);

type ResourceOptions = Record<string, any>;

function getOwnerDocument(): Document | null {
  return typeof document === 'undefined' ? null : document;
}

function getContainer(doc: Document): Element | null {
  return doc.head || doc.documentElement;
}

function isValidHref(method: string, href: unknown): href is string {
  if (typeof href !== 'string' || href.length === 0) {
    if (__DEV__) {
      const encountered =
        href === '' ? 'an empty string' : `\`${String(href)}\``;
      console.error(
        `${method}(): Expected the \`href\` argument (first) to be a non-empty string ` +
          `but encountered ${encountered} instead.`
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

function normalizeCrossOriginValue(
  method: string,
  value: unknown
): string | undefined {
  if (value === undefined) {
    return undefined;
  }
  if (typeof value !== 'string') {
    if (__DEV__) {
      const type = value === null ? 'null' : typeof value;
      console.error(
        `${method}(): Expected the \`crossOrigin\` option (second argument) ` +
          `to be a string but encountered something with type "${type}" instead. ` +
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
  if (!isValidHref('ReactDOM.prefetchDNS', href)) {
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
  if (!isValidHref('ReactDOM.preconnect', href)) {
    return;
  }
  const doc = getOwnerDocument();
  if (!doc) {
    return;
  }
  const crossOrigin = normalizeCrossOriginValue(
    'ReactDOM.preconnect',
    options?.crossOrigin
  );
  appendLink(doc, {
    rel: 'preconnect',
    href,
    crossorigin: crossOrigin ?? null,
  });
}

export function preload(href: string, options: ResourceOptions) {
  if (!isValidHref('ReactDOM.preload', href)) {
    return;
  }
  if (!options || typeof options !== 'object') {
    if (__DEV__) {
      console.error(
        'ReactDOM.preload(): Expected the `options` argument (second) to be an object with an `as` property.'
      );
    }
    return;
  }
  const as = options.as;
  if (typeof as !== 'string' || !VALID_PRELOAD_AS.has(as)) {
    if (__DEV__) {
      console.error(
        'ReactDOM.preload(): Expected the `as` property in the `options` argument (second) ' +
          'to contain a valid value.'
      );
    }
    return;
  }
  const doc = getOwnerDocument();
  if (!doc) {
    return;
  }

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

  const crossOrigin =
    as === 'font'
      ? ''
      : normalizeCrossOriginValue('ReactDOM.preload', options.crossOrigin);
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
  if (!isValidHref('ReactDOM.preloadModule', href)) {
    return;
  }
  if (
    options !== undefined &&
    (options === null || typeof options !== 'object')
  ) {
    if (__DEV__) {
      console.error(
        'ReactDOM.preloadModule(): Expected the `options` argument (second) to be an object.'
      );
    }
    return;
  }
  const doc = getOwnerDocument();
  if (!doc) {
    return;
  }
  const as = options?.as;
  if (as !== undefined && typeof as !== 'string') {
    if (__DEV__) {
      console.error(
        'ReactDOM.preloadModule(): Expected the `as` property in the `options` argument (second) to contain a string.'
      );
    }
    return;
  }
  const normalizedAs = as && as !== 'script' ? as : null;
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
  const crossOrigin = normalizeCrossOriginValue(
    'ReactDOM.preloadModule',
    options?.crossOrigin
  );
  appendLink(doc, {
    rel: 'modulepreload',
    href,
    as: normalizedAs,
    crossorigin: crossOrigin ?? null,
    integrity:
      typeof options?.integrity === 'string' ? options.integrity : null,
    fetchpriority:
      typeof options?.fetchPriority === 'string' ? options.fetchPriority : null,
    nonce: typeof options?.nonce === 'string' ? options.nonce : null,
  });
}

export function preinit(href: string, options?: ResourceOptions) {
  if (!isValidHref('ReactDOM.preinit', href)) {
    return;
  }
  if (!options || typeof options !== 'object') {
    if (__DEV__) {
      console.error(
        'ReactDOM.preinit(): Expected the `options` argument (second) to be an object with an `as` property.'
      );
    }
    return;
  }
  const as = options.as;
  if (as !== 'style' && as !== 'script') {
    if (__DEV__) {
      console.error(
        'ReactDOM.preinit(): Expected the `as` property in the `options` argument (second) ' +
          'to contain a valid value. Valid values for `as` are "style" and "script".'
      );
    }
    return;
  }
  const doc = getOwnerDocument();
  if (!doc) {
    return;
  }
  if (as === 'style') {
    const crossOrigin = normalizeCrossOriginValue(
      'ReactDOM.preinit',
      options.crossOrigin
    );
    appendLink(doc, {
      rel: 'stylesheet',
      href,
      'data-precedence': 'default',
      crossorigin: crossOrigin ?? null,
      integrity:
        typeof options.integrity === 'string' ? options.integrity : null,
      nonce: typeof options.nonce === 'string' ? options.nonce : null,
      media: typeof options.media === 'string' ? options.media : null,
    });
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
    normalizeCrossOriginValue('ReactDOM.preinit', options.crossOrigin)
  );
  setOptionalAttribute(script, 'integrity', options.integrity);
  setOptionalAttribute(script, 'nonce', options.nonce);
  setOptionalAttribute(script, 'fetchpriority', options.fetchPriority);
  container.appendChild(script);
}

export function preinitModule(href: string, options?: ResourceOptions) {
  if (!isValidHref('ReactDOM.preinitModule', href)) {
    return;
  }
  if (
    options !== undefined &&
    (options === null || typeof options !== 'object')
  ) {
    if (__DEV__) {
      console.error(
        'ReactDOM.preinitModule(): Expected the `options` argument (second) to be an object.'
      );
    }
    return;
  }
  const as = options?.as ?? 'script';
  if (as !== 'script' && as !== 'style') {
    if (__DEV__) {
      console.error(
        'ReactDOM.preinitModule(): Expected the `as` property in the `options` argument (second) ' +
          'to contain a valid value.'
      );
    }
    return;
  }
  const doc = getOwnerDocument();
  if (!doc) {
    return;
  }
  if (as === 'style') {
    appendLink(doc, {
      rel: 'stylesheet',
      href,
      'data-precedence': 'default',
      crossorigin:
        normalizeCrossOriginValue(
          'ReactDOM.preinitModule',
          options?.crossOrigin
        ) ?? null,
      integrity:
        typeof options?.integrity === 'string' ? options.integrity : null,
      nonce: typeof options?.nonce === 'string' ? options.nonce : null,
      media: typeof options?.media === 'string' ? options.media : null,
    });
    return;
  }

  const container = getContainer(doc);
  if (!container || hasScript(doc, href, true)) {
    return;
  }
  const script = doc.createElement('script');
  script.setAttribute('type', 'module');
  script.setAttribute('src', href);
  script.setAttribute('async', '');
  setOptionalAttribute(
    script,
    'crossorigin',
    normalizeCrossOriginValue('ReactDOM.preinitModule', options?.crossOrigin)
  );
  setOptionalAttribute(script, 'integrity', options?.integrity);
  setOptionalAttribute(script, 'nonce', options?.nonce);
  setOptionalAttribute(script, 'fetchpriority', options?.fetchPriority);
  container.appendChild(script);
}
