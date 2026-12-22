import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import React, { act } from 'vuact';
import { createRoot } from '../root';

describe('React 19 document metadata dev warnings', () => {
  const roots: Array<{ unmount(): void }> = [];
  let errorSpy: any;

  beforeEach(() => {
    (globalThis as any).__DEV__ = true;
    document.head.innerHTML = '';
    document.body.innerHTML = '';
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    for (const root of roots.splice(0)) {
      root.unmount();
    }
    errorSpy.mockRestore();
    (globalThis as any).__DEV__ = false;
    document.head.innerHTML = '';
    document.body.innerHTML = '';
  });

  function messages(): string[] {
    return (errorSpy.mock.calls as unknown[][]).map((call) =>
      call.map(String).join(' ')
    );
  }

  async function renderIntoDocumentRoot(element: any) {
    const doc = document.implementation.createHTMLDocument('');
    const root = createRoot(doc.documentElement);
    roots.push(root);
    await act(async () => {
      root.render(element);
    });
    return doc;
  }

  async function mountInBody(element: any) {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    roots.push(root);
    await act(async () => {
      root.render(element);
    });
    return container;
  }

  it('warns for itemProp metadata rendered directly outside head/body', async () => {
    for (const tag of ['meta', 'title', 'style', 'link'] as const) {
      const props: any = { itemProp: 'foo' };
      const element =
        tag === 'meta' || tag === 'link'
          ? React.createElement(tag, props)
          : React.createElement(tag, props, 'text');
      await renderIntoDocumentRoot(element);
      const message = messages().find((line) =>
        line.includes(
          `Cannot render a <${tag}> outside the main document if it has an \`itemProp\` prop.`
        )
      );
      expect(message).toBeDefined();
      expect(message).toContain(
        '`itemProp` suggests the tag belongs to an `itemScope` which can appear anywhere in the DOM.'
      );
      expect(message).toContain(
        `If you were intending for React to hoist this <${tag}> remove the \`itemProp\` prop.`
      );
      expect(message).toContain(
        'Otherwise, try moving this tag into the <head> or <body> of the Document.'
      );
      errorSpy.mockClear();
    }
  });

  it('does not warn for itemProp metadata inside body subtree', async () => {
    await mountInBody(
      React.createElement(
        'div',
        { itemScope: true },
        React.createElement('meta', { itemProp: 'name', content: 'x' })
      )
    );
    expect(messages()).toEqual([]);
  });

  it('warns for inline style and stylesheet link outside the main document', async () => {
    await renderIntoDocumentRoot(
      React.createElement('style', null, 'div{color:red}')
    );
    expect(messages()[0]).toContain(
      'Cannot render a <style> outside the main document without knowing its precedence and a unique href key.'
    );
    errorSpy.mockClear();

    await renderIntoDocumentRoot(
      React.createElement('link', { rel: 'stylesheet', href: '/plain.css' })
    );
    expect(messages()[0]).toContain(
      'Cannot render a <link rel="stylesheet" /> outside the main document without knowing its precedence. Consider adding precedence="default" or moving it into the root <head> tag.'
    );
    errorSpy.mockClear();

    await renderIntoDocumentRoot(React.createElement('link', { href: '/x' }));
    expect(messages()[0]).toContain(
      'Cannot render a <link> outside the main document without a `rel` and `href` prop. Try adding a `rel` and/or `href` prop to this <link> or moving the link into the <head> tag'
    );
    errorSpy.mockClear();

    await renderIntoDocumentRoot(
      React.createElement('link', {
        rel: 'preload',
        href: '/x',
        onLoad: () => {},
      })
    );
    expect(messages()[0]).toContain(
      'Cannot render a <link> with onLoad or onError listeners outside the main document. Try removing onLoad={...} and onError={...} or moving it into the root <head> tag or somewhere in the <body>.'
    );
  });

  it('warns when stylesheet precedence conflicts with loading/disabled props', async () => {
    await mountInBody(
      React.createElement('link', {
        rel: 'stylesheet',
        href: 'foo',
        precedence: 'default',
        onLoad: () => {},
      })
    );
    expect(messages()).toHaveLength(1);
    expect(messages()[0]).toContain(
      'React encountered a <link rel="stylesheet" href="foo" ... /> with a `precedence` prop that also included an `onLoad` prop.'
    );
    expect(messages()[0]).toContain(
      'remove the `onLoad` prop, otherwise remove the `precedence` prop.'
    );
    errorSpy.mockClear();

    await mountInBody(
      React.createElement('link', {
        rel: 'stylesheet',
        href: 'foo',
        precedence: 'default',
        onLoad: () => {},
        onError: () => {},
        disabled: true,
      })
    );
    expect(messages()[0]).toContain(
      'also included the `onLoad`, `onError`, and `disabled` props.'
    );
    expect(messages()[0]).toContain(
      'remove the `onLoad`, `onError`, and `disabled` props, otherwise remove the `precedence` prop.'
    );
  });
  it('warns for script, noscript and template outside main document', async () => {
    await renderIntoDocumentRoot(
      React.createElement('script', { src: '/sync.js' })
    );
    expect(messages()[0]).toContain(
      'Cannot render a sync or defer <script> outside the main document without knowing its order. Try adding async="" or moving it into the root <head> tag.'
    );
    errorSpy.mockClear();

    await renderIntoDocumentRoot(
      React.createElement('script', {
        async: true,
        src: '/async.js',
        onLoad: () => {},
        onError: () => {},
      })
    );
    expect(messages()[0]).toContain(
      'Cannot render a <script> with onLoad or onError listeners outside the main document. Try removing onLoad={...} and onError={...} or moving it into the root <head> tag or somewhere in the <body>.'
    );
    errorSpy.mockClear();

    await renderIntoDocumentRoot(
      React.createElement('script', { async: true })
    );
    expect(messages()[0]).toContain(
      'Cannot render a <script> outside the main document without `async={true}` and a non-empty `src` prop. Ensure there is a valid `src` and either make the script async or move it into the root <head> tag or somewhere in the <body>.'
    );
    errorSpy.mockClear();

    await renderIntoDocumentRoot(
      React.createElement('script', {
        async: true,
        src: '/valid.js',
      })
    );
    expect(messages()).toEqual([]);
    errorSpy.mockClear();

    await renderIntoDocumentRoot(React.createElement('noscript', null, 'x'));
    expect(messages()[0]).toContain(
      'Cannot render <noscript> outside the main document. Try moving it into the root <head> tag.'
    );
    errorSpy.mockClear();

    await renderIntoDocumentRoot(React.createElement('template', null));
    expect(messages()[0]).toContain(
      'Cannot render <template> outside the main document. Try moving it into the root <head> tag.'
    );
    errorSpy.mockClear();

    await mountInBody(
      React.createElement(
        'div',
        null,
        React.createElement('script', { src: '/inline.js' }),
        React.createElement('noscript', null, 'x'),
        React.createElement('template', null)
      )
    );
    expect(messages()).toEqual([]);
  });

  it('warns for itemProp script outside main document', async () => {
    await renderIntoDocumentRoot(
      React.createElement('script', { itemProp: 'foo', src: '/x.js' })
    );
    expect(messages()[0]).toContain(
      'Cannot render a <script> outside the main document if it has an `itemProp` prop.'
    );
    expect(messages()[0]).toContain(
      'If you were intending for React to hoist this <script> remove the `itemProp` prop.'
    );
  });
  it('keeps DOM refs and attributes for script, noscript and template', async () => {
    const scriptRef = React.createRef<HTMLScriptElement>();
    const noscriptRef = React.createRef<HTMLElement>();
    const templateRef = React.createRef<HTMLTemplateElement>();
    await mountInBody(
      React.createElement(
        'div',
        null,
        React.createElement('script', {
          ref: scriptRef,
          async: true,
          src: '/x.js',
          onLoad: () => {},
          'data-test': 'script',
        }),
        React.createElement('noscript', {
          ref: noscriptRef,
          id: 'ns',
        }),
        React.createElement('template', {
          ref: templateRef,
          id: 'tpl',
        })
      )
    );
    expect(scriptRef.current).toBeInstanceOf(HTMLScriptElement);
    expect(scriptRef.current?.getAttribute('data-test')).toBe('script');
    expect(scriptRef.current?.getAttribute('async')).not.toBeNull();
    expect(scriptRef.current?.getAttribute('src')).toBe('/x.js');
    expect(noscriptRef.current).toBeInstanceOf(HTMLElement);
    expect(noscriptRef.current?.id).toBe('ns');
    expect(templateRef.current).toBeInstanceOf(HTMLTemplateElement);
    expect(templateRef.current?.id).toBe('tpl');
  });
});
