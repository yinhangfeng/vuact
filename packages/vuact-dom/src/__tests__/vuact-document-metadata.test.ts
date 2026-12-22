import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import React, { act } from 'vuact';
import type { ReactElement } from 'react';
import { createRoot } from '../root';

function headElements(selector: string) {
  return [...document.head.querySelectorAll(selector)];
}

describe('React 19 document metadata hoisting', () => {
  const roots: Array<{ unmount(): void }> = [];

  beforeEach(() => {
    document.head.innerHTML = '';
  });

  afterEach(() => {
    for (const root of roots.splice(0)) {
      root.unmount();
    }
    document.head.innerHTML = '';
  });

  async function mount(element: ReactElement) {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    roots.push(root);
    await act(() => root.render(element));
    return {
      container,
      root,
      render(next: ReactElement) {
        return act(() => root.render(next));
      },
    };
  }

  it('hoists title, meta, and non-stylesheet link then cleans them on unmount', async () => {
    const { container, root, render } = await mount(
      React.createElement(
        'div',
        null,
        React.createElement('title', { 'data-foo': 'foo' }, 'a title'),
        React.createElement('meta', {
          name: 'description',
          content: 'desc',
        }),
        React.createElement('link', { rel: 'canonical', href: '/foo' })
      )
    );

    expect(container.querySelector('title, meta, link')).toBeNull();
    expect(headElements('title')).toHaveLength(1);
    expect(headElements('title')[0].textContent).toBe('a title');
    expect(headElements('title')[0].getAttribute('data-foo')).toBe('foo');
    expect(
      headElements('meta[name="description"]')[0].getAttribute('content')
    ).toBe('desc');
    expect(headElements('link[rel="canonical"]')[0].getAttribute('href')).toBe(
      '/foo'
    );

    await render(
      React.createElement(
        'div',
        null,
        React.createElement('title', { 'data-foo': 'bar' }, 'another title')
      )
    );
    expect(headElements('title')).toHaveLength(1);
    expect(headElements('title')[0].textContent).toBe('another title');
    expect(headElements('title')[0].getAttribute('data-foo')).toBe('bar');
    expect(headElements('meta')).toHaveLength(0);
    expect(headElements('link')).toHaveLength(0);

    await act(() => root.render(React.createElement('div')));
    expect(headElements('title')).toHaveLength(0);
  });

  it('dedupes identical meta/link while mounted and cleans after the last unmount', async () => {
    function Meta({ show }: { show: boolean }) {
      return show
        ? React.createElement('meta', { name: 'robots', content: 'noindex' })
        : null;
    }

    const { render } = await mount(
      React.createElement(
        'div',
        null,
        React.createElement(Meta, { show: true }),
        React.createElement(Meta, { show: true })
      )
    );
    expect(headElements('meta[name="robots"]')).toHaveLength(1);

    await render(
      React.createElement(
        'div',
        null,
        React.createElement(Meta, { show: true }),
        React.createElement(Meta, { show: false })
      )
    );
    expect(headElements('meta[name="robots"]')).toHaveLength(1);

    await render(
      React.createElement(
        'div',
        null,
        React.createElement(Meta, { show: false }),
        React.createElement(Meta, { show: false })
      )
    );
    expect(headElements('meta[name="robots"]')).toHaveLength(0);
  });

  it('keeps styles inline without href+precedence and hoists style resources', async () => {
    const css = 'body{color:red}';
    const { container, root, render } = await mount(
      React.createElement(
        'div',
        null,
        React.createElement('style', null, 'div{color:blue}'),
        React.createElement('style', { href: 'theme', precedence: 'foo' }, css)
      )
    );

    expect(container.querySelector('style')?.textContent).toBe(
      'div{color:blue}'
    );
    const resource = headElements('style[data-href="theme"]');
    expect(resource).toHaveLength(1);
    expect(resource[0].textContent).toBe(css);
    expect(resource[0].getAttribute('data-precedence')).toBe('foo');

    await act(() => root.render(React.createElement('div', null, 'done')));
    // Style resources are retained after unmount.
    expect(headElements('style[data-href="theme"]')).toHaveLength(1);
    await render(React.createElement('div', null, 'done'));
    expect(container.textContent).toBe('done');
  });

  it('hoists stylesheet links with precedence and orders precedence groups', async () => {
    const { container, root, render } = await mount(
      React.createElement(
        'div',
        null,
        React.createElement('link', {
          rel: 'stylesheet',
          href: '/foo1.css',
          precedence: 'foo',
        }),
        React.createElement('link', {
          rel: 'stylesheet',
          href: '/default.css',
          precedence: 'default',
        }),
        React.createElement('link', {
          rel: 'stylesheet',
          href: '/foo2.css',
          precedence: 'foo',
        }),
        React.createElement('link', {
          rel: 'stylesheet',
          href: '/plain.css',
        })
      )
    );

    const stylesheets = headElements('link[rel="stylesheet"]');
    expect(stylesheets.map((el) => el.getAttribute('href'))).toEqual([
      '/foo1.css',
      '/foo2.css',
      '/default.css',
    ]);
    expect(stylesheets[0].getAttribute('data-precedence')).toBe('foo');
    expect(stylesheets[0].hasAttribute('precedence')).toBe(false);
    expect(
      container.querySelector('link[rel="stylesheet"]')?.getAttribute('href')
    ).toBe('/plain.css');

    await act(() => root.render(React.createElement('div')));
    // Stylesheet resources retain after unmount.
    expect(headElements('link[rel="stylesheet"]')).toHaveLength(3);
    await render(React.createElement('div'));
  });

  it('does not hoist itemProp metadata', async () => {
    const { container, render } = await mount(
      React.createElement(
        'div',
        null,
        React.createElement('meta', {
          itemProp: 'name',
          content: 'value',
        })
      )
    );
    expect(headElements('meta')).toHaveLength(0);
    expect(container.querySelector('meta')?.getAttribute('itemprop')).toBe(
      'name'
    );
    await render(React.createElement('div'));
  });

  it('supports dangerouslySetInnerHTML for title', async () => {
    await mount(
      React.createElement('title', {
        dangerouslySetInnerHTML: { __html: '<b>title</b>' },
      })
    );
    expect(headElements('title')[0].textContent).toBe('<b>title</b>');
  });
  it('hoists async external scripts as deduplicated retained resources', async () => {
    const { container, root, render } = await mount(
      React.createElement(
        'div',
        null,
        React.createElement('script', {
          async: true,
          src: '/app.js',
          'data-first': 'yes',
        }),
        React.createElement('script', {
          async: true,
          src: '/app.js',
          'data-second': 'yes',
        }),
        React.createElement('script', {
          async: true,
          src: '/handler.js',
          onLoad: () => {},
        }),
        React.createElement('script', {
          src: '/sync.js',
          defer: true,
        })
      )
    );

    expect(headElements('script')).toHaveLength(1);
    const resource = headElements('script')[0];
    expect(resource.getAttribute('src')).toBe('/app.js');
    expect(resource.getAttribute('async')).toBe('');
    expect(resource.getAttribute('data-first')).toBe('yes');
    expect(resource.hasAttribute('data-second')).toBe(false);

    const inlineScripts = [...container.querySelectorAll('script')];
    expect(inlineScripts.map((el) => el.getAttribute('src'))).toEqual([
      '/handler.js',
      '/sync.js',
    ]);
    expect(inlineScripts[0].hasAttribute('async')).toBe(true);
    expect(inlineScripts[1].hasAttribute('defer')).toBe(true);

    await render(
      React.createElement(
        'div',
        null,
        React.createElement('script', {
          async: true,
          src: '/app.js',
          'data-new': 'new',
        })
      )
    );
    expect(headElements('script')).toHaveLength(1);
    expect(headElements('script')[0].getAttribute('data-new')).toBeNull();
    expect(headElements('script')[0].getAttribute('data-first')).toBe('yes');

    await act(() => root.render(React.createElement('div')));
    // Script resources are retained after the last component unmounts.
    expect(headElements('script')).toHaveLength(1);
  });

  it('hoists async module scripts and adopts existing SSR script resources', async () => {
    const existing = document.createElement('script');
    existing.setAttribute('async', '');
    existing.setAttribute('src', '/ssr.js');
    existing.setAttribute('data-ssr', '1');
    document.head.appendChild(existing);

    const { container } = await mount(
      React.createElement(
        'div',
        null,
        React.createElement('script', {
          async: true,
          type: 'module',
          src: '/ssr.js',
          'data-client': '1',
        }),
        React.createElement('script', {
          async: true,
          type: 'module',
          src: '/module.js',
          crossOrigin: 'anonymous',
        })
      )
    );

    expect(container.querySelector('script')).toBeNull();
    const scripts = headElements('script');
    expect(scripts).toHaveLength(2);
    expect(scripts[0]).toBe(existing);
    expect(scripts[0].getAttribute('data-client')).toBeNull();
    expect(scripts[0].getAttribute('data-ssr')).toBe('1');
    expect(scripts[1].getAttribute('src')).toBe('/module.js');
    expect(scripts[1].getAttribute('type')).toBe('module');
    expect(scripts[1].getAttribute('crossorigin')).toBe('anonymous');
    expect(scripts[1].hasAttribute('data-precedence')).toBe(false);
  });
  it('hoists script resources into the document root ownerDocument', async () => {
    const doc = document.implementation.createHTMLDocument('');
    const root = createRoot(doc as any);
    roots.push(root);
    await act(() =>
      root.render(
        React.createElement('script', { async: true, src: '/doc-root.js' })
      )
    );
    expect(doc.head.querySelector('script[src="/doc-root.js"]')).not.toBeNull();
    expect(
      document.head.querySelector('script[src="/doc-root.js"]')
    ).toBeNull();
  });
  it('keeps metadata and scripts inline in svg, hoisting in foreignObject', async () => {
    const { container } = await mount(
      React.createElement(
        'div',
        null,
        React.createElement(
          'svg',
          null,
          React.createElement(
            'path',
            null,
            React.createElement('title', null, 'svg title'),
            React.createElement('meta', {
              name: 'svg-meta',
              content: '1',
            }),
            React.createElement('link', {
              rel: 'stylesheet',
              href: '/svg.css',
              precedence: 'default',
            }),
            React.createElement('script', {
              async: true,
              src: '/svg.js',
            })
          ),
          React.createElement(
            'foreignObject',
            null,
            React.createElement('title', null, 'html title'),
            React.createElement('meta', {
              name: 'html-meta',
              content: '2',
            }),
            React.createElement('link', {
              rel: 'stylesheet',
              href: '/html.css',
              precedence: 'default',
            }),
            React.createElement('script', {
              async: true,
              src: '/html.js',
            })
          )
        )
      )
    );

    expect(headElements('title')).toHaveLength(1);
    expect(headElements('title')[0].textContent).toBe('html title');
    expect(headElements('meta')).toHaveLength(1);
    expect(headElements('meta')[0].getAttribute('name')).toBe('html-meta');
    expect(headElements('link')).toHaveLength(1);
    expect(headElements('link')[0].getAttribute('href')).toBe('/html.css');
    expect(headElements('link')[0].getAttribute('data-precedence')).toBe(
      'default'
    );
    expect(headElements('script')).toHaveLength(1);
    expect(headElements('script')[0].getAttribute('src')).toBe('/html.js');
    expect(headElements('script')[0].hasAttribute('async')).toBe(true);

    const svg = container.querySelector('svg')!;
    const path = svg.querySelector('path')!;
    expect(path.querySelector('title')?.textContent).toBe('svg title');
    expect(path.querySelector('meta')?.getAttribute('name')).toBe('svg-meta');
    expect(path.querySelector('link')?.getAttribute('href')).toBe('/svg.css');
    expect(path.querySelector('link')?.hasAttribute('data-precedence')).toBe(
      false
    );
    expect(path.querySelector('link')?.getAttribute('precedence')).toBe(
      'default'
    );
    expect(path.querySelector('script')?.getAttribute('src')).toBe('/svg.js');
    expect(path.querySelector('script')?.hasAttribute('async')).toBe(true);

    const foreignObject = [...svg.children].find(
      (child) => child.tagName.toLowerCase() === 'foreignobject'
    )!;
    expect(foreignObject).toBeDefined();
    expect(foreignObject.querySelector('title, meta, link, script')).toBeNull();
  });
  it('tracks svg namespace context across component boundaries', async () => {
    function SvgContent() {
      return React.createElement(
        'g',
        null,
        React.createElement('title', null, 'component svg title'),
        React.createElement('script', {
          async: true,
          src: '/component-svg.js',
        })
      );
    }
    function HtmlContent() {
      return React.createElement(
        'div',
        null,
        React.createElement('title', null, 'component html title'),
        React.createElement('script', {
          async: true,
          src: '/component-html.js',
        })
      );
    }
    const { container } = await mount(
      React.createElement(
        'svg',
        null,
        React.createElement('path', null, React.createElement(SvgContent)),
        React.createElement(
          'foreignObject',
          null,
          React.createElement(HtmlContent)
        )
      )
    );

    expect(headElements('title')).toHaveLength(1);
    expect(headElements('title')[0].textContent).toBe('component html title');
    expect(headElements('script')).toHaveLength(1);
    expect(headElements('script')[0].getAttribute('src')).toBe(
      '/component-html.js'
    );
    const svg = container.querySelector('svg')!;
    const path = svg.querySelector('path')!;
    expect(path.querySelector('title')?.textContent).toBe(
      'component svg title'
    );
    expect(path.querySelector('script')?.getAttribute('src')).toBe(
      '/component-svg.js'
    );
  });
  it('suppresses hoistable instances inside hidden Activity and reveals them', async () => {
    const Activity = React.Activity as any;
    function NestedMeta() {
      return React.createElement(
        'div',
        null,
        React.createElement('title', null, 'Nested Title'),
        React.createElement('meta', { name: 'nested', content: 'yes' })
      );
    }
    const { render } = await mount(
      React.createElement(
        'div',
        null,
        React.createElement(
          Activity,
          { mode: 'visible' },
          React.createElement('title', null, 'Visible Title')
        ),
        React.createElement(
          Activity,
          { mode: 'hidden' },
          React.createElement('title', null, 'Hidden Title'),
          React.createElement('meta', { name: 'hidden', content: 'yes' }),
          React.createElement(NestedMeta)
        )
      )
    );

    expect(headElements('title')).toHaveLength(1);
    expect(headElements('title')[0].textContent).toBe('Visible Title');
    expect(headElements('meta')).toHaveLength(0);

    await render(
      React.createElement(
        'div',
        null,
        React.createElement(
          Activity,
          { mode: 'hidden' },
          React.createElement('title', null, 'Visible Title')
        ),
        React.createElement(
          Activity,
          { mode: 'visible' },
          React.createElement('title', null, 'Hidden Title'),
          React.createElement('meta', { name: 'hidden', content: 'yes' }),
          React.createElement(NestedMeta)
        )
      )
    );

    expect(headElements('title')).toHaveLength(2);
    expect(
      headElements('title')
        .map((el) => el.textContent)
        .sort()
    ).toEqual(['Hidden Title', 'Nested Title']);
    expect(headElements('meta')).toHaveLength(2);

    await render(
      React.createElement(
        'div',
        null,
        React.createElement(
          Activity,
          { mode: 'hidden' },
          React.createElement('title', null, 'Hidden Title'),
          React.createElement('meta', { name: 'hidden', content: 'yes' })
        )
      )
    );
    expect(headElements('title')).toHaveLength(0);
    expect(headElements('meta')).toHaveLength(0);
  });
});
