import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  prefetchDNS,
  preconnect,
  preload,
  preloadModule,
  preinit,
  preinitModule,
} from '../react-dom';

function attr(selector: string, name: string) {
  return document.querySelector(selector)?.getAttribute(name);
}

describe('React 19 client resource hints', () => {
  beforeEach(() => {
    document.head.innerHTML = '';
    document.body.innerHTML = '';
  });

  afterEach(() => {
    document.head.innerHTML = '';
    document.body.innerHTML = '';
  });

  it('inserts and dedupes dns-prefetch and preconnect links', () => {
    prefetchDNS('https://img.example.com');
    prefetchDNS('https://img.example.com');
    expect(document.head.querySelectorAll('link')).toHaveLength(1);
    expect(attr('link', 'rel')).toBe('dns-prefetch');
    expect(attr('link', 'href')).toBe('https://img.example.com');

    preconnect('https://cdn.example.com');
    preconnect('https://cdn.example.com');
    preconnect('https://cdn.example.com', { crossOrigin: 'anonymous' });
    preconnect('https://cdn.example.com', { crossOrigin: 'use-credentials' });

    const links = [...document.head.querySelectorAll('link')];
    const preconnects = links.filter(
      (link) => link.getAttribute('rel') === 'preconnect'
    );
    expect(preconnects).toHaveLength(3);
    expect(preconnects[0].getAttribute('crossorigin')).toBeNull();
    expect(preconnects[1].getAttribute('crossorigin')).toBe('');
    expect(preconnects[2].getAttribute('crossorigin')).toBe('use-credentials');
  });

  it('inserts preload links with resource attributes and dedupes', () => {
    preload('https://cdn.example.com/app.css', {
      as: 'style',
      media: '(min-width: 800px)',
      integrity: 'sha256-abc',
      crossOrigin: 'use-credentials',
    });
    preload('https://cdn.example.com/app.css', {
      as: 'style',
      media: '(min-width: 800px)',
      integrity: 'sha256-abc',
      crossOrigin: 'use-credentials',
    });

    const link = document.head.querySelector('link[rel="preload"]');
    expect(link).not.toBeNull();
    expect(link?.getAttribute('as')).toBe('style');
    expect(link?.getAttribute('href')).toBe('https://cdn.example.com/app.css');
    expect(link?.getAttribute('media')).toBe('(min-width: 800px)');
    expect(link?.getAttribute('integrity')).toBe('sha256-abc');
    expect(link?.getAttribute('crossorigin')).toBe('use-credentials');
    expect(document.head.querySelectorAll('link[rel="preload"]')).toHaveLength(
      1
    );
  });

  it('enforces anonymous crossorigin for fonts and supports imageSrcSet', () => {
    preload('https://cdn.example.com/font.woff2', {
      as: 'font',
      crossOrigin: 'use-credentials',
      type: 'font/woff2',
    });
    const font = document.head.querySelector('link[as="font"]');
    expect(font?.getAttribute('crossorigin')).toBe('');
    expect(font?.getAttribute('type')).toBe('font/woff2');

    preload('https://cdn.example.com/hero.png', {
      as: 'image',
      imageSrcSet: 'https://cdn.example.com/hero-2x.png 2x',
      imageSizes: '100vw',
      fetchPriority: 'high',
    });
    const image = document.head.querySelector('link[as="image"]');
    expect(image?.getAttribute('imagesrcset')).toContain('hero-2x.png');
    expect(image?.getAttribute('imagesizes')).toBe('100vw');
    expect(image?.getAttribute('fetchpriority')).toBe('high');
  });

  it('omits href for imageSrcSet preloads and dedupes by srcset/sizes', () => {
    preload('https://cdn.example.com/a.png', {
      as: 'image',
      imageSrcSet: 'https://cdn.example.com/a-2x.png 2x',
    });
    preload('https://cdn.example.com/b.png', {
      as: 'image',
      imageSrcSet: 'https://cdn.example.com/a-2x.png 2x',
    });
    preload('https://cdn.example.com/a.png', {
      as: 'image',
      imageSrcSet: 'https://cdn.example.com/a-2x.png 2x',
      imageSizes: '100vw',
    });
    preload('https://cdn.example.com/a.png', {
      as: 'image',
      imageSizes: '100vw',
    });

    const images = [
      ...document.head.querySelectorAll('link[rel="preload"][as="image"]'),
    ];
    expect(images).toHaveLength(3);
    expect(images[0].getAttribute('href')).toBeNull();
    expect(images[0].getAttribute('imagesrcset')).toContain('a-2x.png');
    expect(images[1].getAttribute('imagesizes')).toBe('100vw');
    expect(images[2].getAttribute('imagesizes')).toBeNull();
    expect(images[2].getAttribute('href')).toBe(
      'https://cdn.example.com/a.png'
    );
    expect(images[2].hasAttribute('imagesrcset')).toBe(false);
  });

  it('skips preloads when a matching stylesheet or script is already present', () => {
    preinit('https://cdn.example.com/app.css', { as: 'style' });
    preload('https://cdn.example.com/app.css', { as: 'style' });
    const preloads = document.head.querySelectorAll('link[rel="preload"]');
    expect(preloads).toHaveLength(0);

    preinit('https://cdn.example.com/app.js', { as: 'script' });
    preload('https://cdn.example.com/app.js', { as: 'script' });
    expect(document.head.querySelectorAll('link[rel="preload"]')).toHaveLength(
      0
    );

    preinitModule('https://cdn.example.com/mod.js');
    preloadModule('https://cdn.example.com/mod.js');
    expect(
      document.head.querySelectorAll('link[rel="modulepreload"]')
    ).toHaveLength(0);
  });

  it('inserts modulepreload links with optional as, cors, integrity, nonce and fetchPriority', () => {
    preloadModule('https://cdn.example.com/mod.js');
    preloadModule('https://cdn.example.com/mod.js', { as: 'script' });
    preloadModule('https://cdn.example.com/worker.js', {
      as: 'serviceworker',
      crossOrigin: 'use-credentials',
      integrity: 'sha256-mod',
      nonce: 'nonce-1',
      fetchPriority: 'low',
    });

    const links = [
      ...document.head.querySelectorAll('link[rel="modulepreload"]'),
    ];
    expect(links).toHaveLength(2);
    expect(links[0].getAttribute('href')).toBe(
      'https://cdn.example.com/mod.js'
    );
    expect(links[0].getAttribute('as')).toBeNull();
    expect(links[1].getAttribute('as')).toBe('serviceworker');
    expect(links[1].getAttribute('crossorigin')).toBe('use-credentials');
    expect(links[1].getAttribute('integrity')).toBe('sha256-mod');
    expect(links[1].getAttribute('nonce')).toBe('nonce-1');
    expect(links[1].getAttribute('fetchpriority')).toBe('low');
  });

  it('preinits styles and scripts with default precedence and async', () => {
    preinit('https://cdn.example.com/app.css', { as: 'style' });
    preinit('https://cdn.example.com/app.css', { as: 'style' });
    preinit('https://cdn.example.com/app.js', { as: 'script' });
    preinit('https://cdn.example.com/app.js', { as: 'script' });

    const styles = document.head.querySelectorAll('link[rel="stylesheet"]');
    expect(styles).toHaveLength(1);
    expect(styles[0].getAttribute('href')).toBe(
      'https://cdn.example.com/app.css'
    );
    expect(styles[0].getAttribute('data-precedence')).toBe('default');

    const scripts = document.head.querySelectorAll('script[src]');
    expect(scripts).toHaveLength(1);
    expect(scripts[0].getAttribute('src')).toBe(
      'https://cdn.example.com/app.js'
    );
    expect(scripts[0].hasAttribute('async')).toBe(true);
  });

  it('preinitModules scripts as type=module and ignores non-script as values', () => {
    preinitModule('https://cdn.example.com/mod.js');
    preinitModule('https://cdn.example.com/mod.js');
    preinitModule('https://cdn.example.com/mod.css', { as: 'style' });

    const scripts = document.head.querySelectorAll('script[type="module"]');
    expect(scripts).toHaveLength(1);
    expect(scripts[0].getAttribute('src')).toBe(
      'https://cdn.example.com/mod.js'
    );
    expect(scripts[0].hasAttribute('async')).toBe(true);
    expect(
      document.head.querySelectorAll('link[rel="stylesheet"]')
    ).toHaveLength(0);
  });

  it('honors preinit style precedence and fetchPriority options', () => {
    preinit('https://cdn.example.com/app.css', {
      as: 'style',
      precedence: 'high',
      fetchPriority: 'high',
    });
    const style = document.head.querySelector('link[rel="stylesheet"]');
    expect(style?.getAttribute('data-precedence')).toBe('high');
    expect(style?.getAttribute('fetchpriority')).toBe('high');
  });

  it('ignores invalid arguments without throwing', () => {
    expect(() => prefetchDNS('')).not.toThrow();
    expect(() => preconnect(undefined as any)).not.toThrow();
    expect(() => preload('https://cdn.example.com/x', {} as any)).not.toThrow();
    expect(() =>
      preloadModule('https://cdn.example.com/x', { as: true } as any)
    ).not.toThrow();
    expect(() => preinit('https://cdn.example.com/x', {} as any)).not.toThrow();
    expect(() =>
      preinitModule('https://cdn.example.com/x', { as: 'invalid' } as any)
    ).not.toThrow();
    const modulePreloads = [
      ...document.head.querySelectorAll('link[rel="modulepreload"]'),
    ];
    expect(modulePreloads).toHaveLength(1);
    expect(modulePreloads[0].getAttribute('href')).toBe(
      'https://cdn.example.com/x'
    );
    expect(document.head.children).toHaveLength(1);
  });
});
