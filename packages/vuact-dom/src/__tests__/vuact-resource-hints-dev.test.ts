import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  prefetchDNS,
  preconnect,
  preload,
  preloadModule,
  preinit,
  preinitModule,
} from '../react-dom';

describe('React 19 resource hint dev warnings', () => {
  let errorSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    (globalThis as any).__DEV__ = true;
    document.head.innerHTML = '';
    document.body.innerHTML = '';
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    errorSpy.mockRestore();
    (globalThis as any).__DEV__ = false;
    document.head.innerHTML = '';
    document.body.innerHTML = '';
  });

  function messages(): string[] {
    return (errorSpy.mock.calls as unknown[][]).map((call) => String(call[0]));
  }

  it('warns on prefetchDNS invalid href and unexpected second argument', () => {
    (prefetchDNS as any)('');
    (prefetchDNS as any)('https://a.example', { crossOrigin: 'anonymous' });
    (prefetchDNS as any)('https://a.example', 'unexpected');
    const list = messages();
    expect(list).toHaveLength(3);
    expect(list[0]).toContain(
      'ReactDOM.prefetchDNS(): Expected the `href` argument (first) to be a non-empty string but encountered an empty string instead.'
    );
    expect(list[1]).toContain(
      'ReactDOM.prefetchDNS(): Expected only one argument, `href`, but encountered something with type "object" as a second argument instead.'
    );
    expect(list[1]).toContain(
      'It looks like the you are attempting to set a crossOrigin property'
    );
    expect(list[2]).toContain(
      'ReactDOM.prefetchDNS(): Expected only one argument, `href`, but encountered "unexpected" as a second argument instead.'
    );
  });

  it('warns on preconnect invalid href, options and crossOrigin', () => {
    preconnect(undefined as any);
    preconnect('https://a.example', true as any);
    preconnect('https://a.example', { crossOrigin: true as any });
    const [hrefMsg, optionsMsg, crossOriginMsg] = messages();
    expect(hrefMsg).toContain(
      'ReactDOM.preconnect(): Expected the `href` argument (first) to be a non-empty string but encountered `undefined` instead.'
    );
    expect(optionsMsg).toContain(
      'ReactDOM.preconnect(): Expected the `options` argument (second) to be an object but encountered something with type "boolean" instead.'
    );
    expect(crossOriginMsg).toContain(
      'ReactDOM.preconnect(): Expected the `crossOrigin` option (second argument) to be a string but encountered something with type "boolean" instead.'
    );
  });

  it('aggregates preload validation problems into a single warning', () => {
    preload(undefined as any, undefined as any);
    expect(messages()).toHaveLength(1);
    expect(messages()[0]).toContain(
      'ReactDOM.preload(): Expected two arguments, a non-empty `href` string and an `options` object with an `as` property valid for a `<link rel="preload" as="..." />` tag.'
    );
    expect(messages()[0]).toContain(
      'The `href` argument encountered was `undefined`.'
    );
    expect(messages()[0]).toContain(
      'The `options` argument encountered was `undefined`.'
    );
  });

  it('warns for preloadModule invalid as but still inserts the modulepreload link', () => {
    preloadModule('https://cdn.example.com/x', { as: true } as any);
    expect(messages()).toHaveLength(1);
    expect(messages()[0]).toContain(
      'ReactDOM.preloadModule(): Expected two arguments, a non-empty `href` string and, optionally, an `options` object with an `as` property valid for a `<link rel="modulepreload" as="..." />` tag.'
    );
    expect(messages()[0]).toContain(
      'The `as` option encountered was something with type "boolean".'
    );
    const link = document.head.querySelector('link[rel="modulepreload"]');
    expect(link?.getAttribute('href')).toBe('https://cdn.example.com/x');
  });

  it('warns for preinit invalid options and preinitModule unsupported as values', () => {
    preinit('https://cdn.example.com/x.css', { as: 'foo' } as any);
    preinitModule('https://cdn.example.com/x.css', { as: 'style' });

    expect(messages()).toEqual([
      expect.stringContaining(
        'ReactDOM.preinit(): Expected the `as` property in the `options` argument (second) to contain a valid value describing the type of resource to be preinitialized but encountered "foo" instead.'
      ),
      expect.stringContaining(
        'ReactDOM.preinitModule(): Expected up to two arguments, a non-empty `href` string and, optionally, an `options` object with a valid `as` property. The `as` option encountered was "style".'
      ),
    ]);
    expect(document.head.children).toHaveLength(0);
  });
});
