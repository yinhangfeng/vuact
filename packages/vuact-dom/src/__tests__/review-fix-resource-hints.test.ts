import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  preconnect,
  prefetchDNS,
  preinit,
  preload,
  preloadModule,
} from '../react-dom';
import {
  buildSSRResourceHeaders,
  createSSRResourceState,
  enterDocumentContainer,
  enterSSRResourceState,
  renderSSRResourcePreloadTags,
} from '../resource-hints';

describe('review fixes: resource hints SSR state and dedupe', () => {
  beforeEach(() => {
    document.head.innerHTML = '';
    document.body.innerHTML = '';
  });

  afterEach(() => {
    document.head.innerHTML = '';
    document.body.innerHTML = '';
  });

  it('H3: SSR preconnect/prefetchDNS are recorded, deduped, and consumed by headers and preamble', () => {
    const state = createSSRResourceState(false);
    const restore = enterSSRResourceState(state);

    prefetchDNS('https://dns.example.com');
    prefetchDNS('https://dns.example.com');
    preconnect('https://cdn.example.com');
    preconnect('https://cdn.example.com');
    preconnect('https://cdn.example.com', { crossOrigin: 'use-credentials' });

    restore();

    expect(state.preconnects).toHaveLength(3);
    expect(state.preconnects[0]).toEqual({
      rel: 'dns-prefetch',
      href: 'https://dns.example.com',
      crossorigin: null,
    });
    expect(state.preconnects[1]).toEqual({
      rel: 'preconnect',
      href: 'https://cdn.example.com',
      crossorigin: null,
    });
    expect(state.preconnects[2]).toEqual({
      rel: 'preconnect',
      href: 'https://cdn.example.com',
      crossorigin: 'use-credentials',
    });

    const headers = buildSSRResourceHeaders(state);
    expect(headers.Link).toContain(
      '<https://dns.example.com>; rel=dns-prefetch'
    );
    expect(headers.Link).toContain('<https://cdn.example.com>; rel=preconnect');
    expect(headers.Link).toContain('crossorigin="use-credentials"');
    // The anonymous preconnect must not carry a crossorigin attribute.
    const anonymousHeader = headers.Link.split(', ').find(
      (part) =>
        part.includes('rel=preconnect') && !part.includes('use-credentials')
    );
    expect(anonymousHeader).not.toContain('crossorigin');

    const preamble = renderSSRResourcePreloadTags(state);
    expect(preamble).toContain(
      '<link rel="dns-prefetch" href="https://dns.example.com"/>'
    );
    expect(preamble).toContain(
      '<link rel="preconnect" href="https://cdn.example.com"/>'
    );
    expect(preamble.match(/rel="preconnect"/g)).toHaveLength(2);
  });

  it('H3: headers-mode preconnect contributes a Link header alongside preload fonts/images', () => {
    const state = createSSRResourceState(true);
    const restore = enterSSRResourceState(state);

    preconnect('https://fonts.example.com', { crossOrigin: 'anonymous' });
    preload('https://fonts.example.com/a.woff2', { as: 'font' });
    restore();

    const headers = buildSSRResourceHeaders(state);
    expect(headers.Link).toContain('rel=preconnect');
    expect(headers.Link).toContain('rel=preload');
    expect(headers.Link).toContain('as="font"');
  });

  it('M-D4: SSR and client dedupe keys include media/type/integrity/nonce/fetchpriority', () => {
    const state = createSSRResourceState(false);
    const restore = enterSSRResourceState(state);

    preload('/app.css', { as: 'style', media: '(min-width: 800px)' });
    preload('/app.css', { as: 'style', media: '(min-width: 800px)' });
    preload('/app.css', { as: 'style', media: '(min-width: 400px)' });
    preload('/app.css', {
      as: 'style',
      media: '(min-width: 800px)',
      integrity: 'sha256-abc',
    });
    preload('/app.css', {
      as: 'style',
      media: '(min-width: 800px)',
      integrity: 'sha256-abc',
      nonce: 'n1',
      type: 'text/css',
      fetchPriority: 'high',
    });
    restore();

    // Two media variants, plus two integrity variants for the 800px media.
    expect(state.preloadTags).toHaveLength(4);

    // Client side: matching probes must agree on the distinguishing attrs.
    preload('/client.css', { as: 'style', media: '(min-width: 800px)' });
    preload('/client.css', { as: 'style', media: '(min-width: 400px)' });
    preload('/client.css', {
      as: 'style',
      media: '(min-width: 800px)',
      integrity: 'sha256-client',
    });

    const links = document.head.querySelectorAll('link[rel="preload"]');
    expect(links).toHaveLength(3);
  });

  it('M-D6: Link header href escapes double quotes', () => {
    const state = createSSRResourceState(true);
    const restore = enterSSRResourceState(state);

    preconnect('https://example.com/search?q="vueact"&x=1');
    restore();

    const headers = buildSSRResourceHeaders(state);
    expect(headers.Link).not.toContain('"vueact"');
    expect(headers.Link).toContain('%22vueact%22');
  });

  it('M-D8: preloadModule serializes referrerPolicy/type/media attributes', () => {
    preloadModule('/worker.js', {
      as: 'serviceworker',
      referrerPolicy: 'no-referrer',
      type: 'text/javascript',
      media: 'print',
      crossOrigin: 'use-credentials',
    });

    const link = document.head.querySelector('link[rel="modulepreload"]');
    expect(link).not.toBeNull();
    expect(link?.getAttribute('referrerpolicy')).toBe('no-referrer');
    expect(link?.getAttribute('type')).toBe('text/javascript');
    expect(link?.getAttribute('media')).toBe('print');
    expect(link?.getAttribute('crossorigin')).toBe('use-credentials');
  });

  it('M-D9: resource hints target the entered document container when one is active', () => {
    const isolated = document.implementation.createHTMLDocument('');
    const restoreDoc = enterDocumentContainer(isolated);

    prefetchDNS('https://isolated.example.com');
    preconnect('https://isolated.example.com');

    expect(
      isolated.head.querySelector('link[rel="dns-prefetch"]')
    ).not.toBeNull();
    expect(
      isolated.head.querySelector('link[rel="preconnect"]')
    ).not.toBeNull();
    expect(document.head.querySelector('link[rel="dns-prefetch"]')).toBeNull();
    expect(document.head.querySelector('link[rel="preconnect"]')).toBeNull();

    restoreDoc();
    isolated.head.innerHTML = '';

    prefetchDNS('https://global.example.com');
    expect(
      document.head.querySelector('link[rel="dns-prefetch"]')
    ).not.toBeNull();
    expect(isolated.head.querySelector('link[rel="dns-prefetch"]')).toBeNull();
  });

  describe('A2: dedupe index (O(1) instead of O(n) rescan)', () => {
    function preloadLinks() {
      return document.head.querySelectorAll('link[rel="preload"]');
    }

    it('repeated identical preload inserts exactly one link', () => {
      for (let i = 0; i < 50; i++) {
        preload('/same.js', { as: 'script' });
      }
      expect(preloadLinks()).toHaveLength(1);
    });

    it('different distinguishing attributes still produce separate links', () => {
      preload('/media.js', { as: 'script', media: '(min-width: 800px)' });
      preload('/media.js', { as: 'script', media: '(min-width: 400px)' });
      preload('/media.js', { as: 'script', media: '(min-width: 800px)' });
      expect(preloadLinks()).toHaveLength(2);
    });

    it('honors links that were already in the DOM (SSR markup) before the first call', () => {
      const existing = document.createElement('link');
      existing.setAttribute('rel', 'preload');
      existing.setAttribute('as', 'script');
      existing.setAttribute('href', '/ssr.js');
      document.head.appendChild(existing);

      preload('/ssr.js', { as: 'script' });
      expect(preloadLinks()).toHaveLength(1);
      expect(preloadLinks()[0]).toBe(existing);
    });

    it('rebuilds the index when a link is removed externally', () => {
      preload('/gone.js', { as: 'script' });
      const link = preloadLinks()[0];
      link.remove();
      expect(preloadLinks()).toHaveLength(0);

      // Count changed -> index re-primed -> the hint is re-inserted.
      preload('/gone.js', { as: 'script' });
      expect(preloadLinks()).toHaveLength(1);
    });

    it('re-inserts when the indexed element was mutated externally', () => {
      preload('/mut.js', { as: 'script' });
      const link = preloadLinks()[0];
      link.setAttribute('media', 'print');

      // Same element count, but verification against the expected attrs fails.
      preload('/mut.js', { as: 'script' });
      expect(preloadLinks()).toHaveLength(2);
    });

    it('skips preload when a matching stylesheet link already exists', () => {
      const sheet = document.createElement('link');
      sheet.setAttribute('rel', 'stylesheet');
      sheet.setAttribute('href', '/app.css');
      document.head.appendChild(sheet);

      preload('/app.css', { as: 'style' });
      expect(preloadLinks()).toHaveLength(0);
    });

    it('skips preload when a matching inline style carries data-href', () => {
      const style = document.createElement('style');
      style.setAttribute('data-href', '/inline.css');
      document.head.appendChild(style);

      preload('/inline.css', { as: 'style' });
      expect(preloadLinks()).toHaveLength(0);
    });

    it('skips preload when an async script with the same src exists', () => {
      const script = document.createElement('script');
      script.setAttribute('async', '');
      script.setAttribute('src', '/async.js');
      document.head.appendChild(script);

      preload('/async.js', { as: 'script' });
      expect(preloadLinks()).toHaveLength(0);
    });

    it('dedupes modulepreload across as variants', () => {
      preloadModule('/mod.js', { as: 'script' });
      preloadModule('/mod.js', { as: 'script' });
      preloadModule('/mod.js');
      expect(
        document.head.querySelectorAll('link[rel="modulepreload"]')
      ).toHaveLength(1);
    });

    it('keeps modulepreload entries distinct per as value', () => {
      preloadModule('/mod2.js', { as: 'script' });
      preloadModule('/mod2.js', { as: 'style' });
      expect(
        document.head.querySelectorAll('link[rel="modulepreload"]')
      ).toHaveLength(2);
    });
  });

  describe('A2: index invalidation when counts stay the same', () => {
    const tick = () => new Promise<void>((r) => setTimeout(r, 0));

    function preloadLinks() {
      return document.head.querySelectorAll('link[rel="preload"]');
    }

    function scriptFor(src: string) {
      return document.head.querySelectorAll(`script[src="${src}"]`);
    }

    it('re-inserts a script that was replaced by another one (stale-true → no missed insert)', async () => {
      preinit('/a.js', { as: 'script' });
      expect(scriptFor('/a.js')).toHaveLength(1);

      // 外部把 /a.js 换成 /b.js：script 数量不变，只有 MutationObserver 能发现
      scriptFor('/a.js')[0].remove();
      const other = document.createElement('script');
      other.setAttribute('src', '/b.js');
      other.setAttribute('async', '');
      document.head.appendChild(other);
      await tick();

      preinit('/a.js', { as: 'script' });
      expect(scriptFor('/a.js')).toHaveLength(1);
      expect(scriptFor('/b.js')).toHaveLength(1);
    });

    it('does not duplicate a script added externally with an unchanged count (stale-false)', async () => {
      preinit('/a.js', { as: 'script' });
      scriptFor('/a.js')[0].remove();
      const other = document.createElement('script');
      other.setAttribute('src', '/b.js');
      other.setAttribute('async', '');
      document.head.appendChild(other);
      await tick();

      preinit('/b.js', { as: 'script' });
      expect(scriptFor('/b.js')).toHaveLength(1);
    });

    it('notices a stylesheet link swapped by hot reload (same count, new href)', async () => {
      const link = document.createElement('link');
      link.setAttribute('rel', 'stylesheet');
      link.setAttribute('href', '/old.css');
      document.head.appendChild(link);
      await tick();

      preload('/old.css', { as: 'style' });
      expect(preloadLinks().length).toBe(0);

      link.remove();
      const replacement = document.createElement('link');
      replacement.setAttribute('rel', 'stylesheet');
      replacement.setAttribute('href', '/new.css');
      document.head.appendChild(replacement);
      await tick();

      preload('/old.css', { as: 'style' });
      expect(preloadLinks().length).toBe(1);
    });

    it('keeps indexes isolated per Document', async () => {
      const isolated = document.implementation.createHTMLDocument('');
      const restoreDoc = enterDocumentContainer(isolated);
      preinit('/shared.js', { as: 'script' });
      expect(
        isolated.head.querySelectorAll('script[src="/shared.js"]')
      ).toHaveLength(1);
      restoreDoc();

      // 主文档没有任何 script：各 Document 的索引互不影响
      expect(scriptFor('/shared.js')).toHaveLength(0);
      preinit('/shared.js', { as: 'script' });
      expect(scriptFor('/shared.js')).toHaveLength(1);
      expect(
        isolated.head.querySelectorAll('script[src="/shared.js"]')
      ).toHaveLength(1);
    });

    // A2 的退化路径：没有 MutationObserver 的环境（老浏览器、部分 SSR/无 DOM 垫片、
    // 测试环境里被裁剪的 jsdom）不能因此抛错或失去去重能力。索引里除了观察器还有
    // 「元素数量变化 → 重建索引」的兜底，这里把这条兜底钉住。
    it('没有 MutationObserver 时仍然去重，并在数量变化后重建索引', () => {
      const isolated = document.implementation.createHTMLDocument('');
      const originalObserver = (globalThis as any).MutationObserver;
      const restoreDoc = enterDocumentContainer(isolated);
      try {
        delete (globalThis as any).MutationObserver;
        expect((globalThis as any).MutationObserver).toBeUndefined();

        // 重复调用仍然只插一次（走缓存 + 逐属性校验，不依赖观察器）
        preinit('/no-observer.js', { as: 'script' });
        preinit('/no-observer.js', { as: 'script' });
        expect(
          isolated.head.querySelectorAll('script[src="/no-observer.js"]')
        ).toHaveLength(1);

        // 外部删除后数量变化 → 兜底重建索引，再次调用能补回来
        isolated.head.querySelector('script[src="/no-observer.js"]')!.remove();
        preinit('/no-observer.js', { as: 'script' });
        expect(
          isolated.head.querySelectorAll('script[src="/no-observer.js"]')
        ).toHaveLength(1);
      } finally {
        restoreDoc();
        (globalThis as any).MutationObserver = originalObserver;
      }
      expect((globalThis as any).MutationObserver).toBe(originalObserver);
    });
  });
});
