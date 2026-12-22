import { Writable } from 'node:stream';
import { describe, expect, it, vi } from 'vitest';
import { Component, createElement, Suspense, useId, useState } from 'vuact';
import server, {
  renderToNodeStream,
  renderToPipeableStream,
  renderToReadableStream,
  renderToStaticMarkup,
  renderToStaticNodeStream,
  renderToString,
  version,
} from '../server';

async function collectStream(stream: NodeJS.ReadableStream) {
  const chunks: string[] = [];
  for await (const chunk of stream as any) {
    chunks.push(String(chunk));
  }
  return chunks.join('');
}

function createWritable() {
  const chunks: string[] = [];
  let ended = false;
  const writable = new Writable({
    write(chunk, _encoding, callback) {
      chunks.push(String(chunk));
      callback();
    },
  });
  writable.on('finish', () => {
    ended = true;
  });
  return {
    writable,
    get html() {
      return chunks.join('');
    },
    get ended() {
      return ended;
    },
  };
}

describe('vuact-dom server public api', () => {
  it('renders React elements to SSR HTML synchronously', () => {
    const html = renderToString(
      createElement('section', {
        className: 'hero',
        style: {
          height: 10,
        },
      })
    );
    expect(typeof html).toBe('string');
    expect(html).toBe('<section class="hero" style="height:10px;"></section>');
  });

  it('renders stateful function and class components on the server', () => {
    function Counter({ initial }: { initial: number }) {
      const [count] = useState(initial);
      return createElement('button', null, `count: ${count}`);
    }
    class Label extends Component<{ text: string }> {
      UNSAFE_componentWillMount() {
        // Legacy server lifecycle should run before render.
      }
      render() {
        return createElement('span', null, this.props.text);
      }
    }
    const html = renderToString(
      createElement(
        'div',
        null,
        createElement(Counter, { initial: 2 }),
        createElement(Label, { text: 'ok' })
      )
    );
    expect(html).toBe('<div><button>count: 2</button><span>ok</span></div>');
  });

  it('supports identifierPrefix for useId during SSR', () => {
    function Id() {
      return createElement('div', { id: useId() });
    }
    expect(
      renderToString(createElement(Id), { identifierPrefix: 'app-' })
    ).toBe('<div id="_app-r_0_"></div>');
  });

  it('strips suppressHydrationWarning and suppressContentEditableWarning props', () => {
    expect(
      renderToString(
        createElement('span', {
          suppressHydrationWarning: true,
          suppressContentEditableWarning: true,
        })
      )
    ).toBe('<span></span>');
  });

  it('omits the style attribute when every React style value is nullish', () => {
    expect(
      renderToString(
        createElement('div', {
          style: { backgroundColor: null, display: undefined },
        })
      )
    ).toBe('<div></div>');
  });

  it('renders inline metadata through renderToString and renderToStaticMarkup', () => {
    const element = createElement(
      'head',
      null,
      createElement('title', null, 'Page'),
      createElement('meta', { name: 'description', content: 'desc' }),
      createElement('link', {
        rel: 'stylesheet',
        href: '/app.css',
        precedence: 'default',
      })
    );
    expect(renderToString(element)).toBe(
      '<head><title>Page</title><meta name="description" content="desc"/><link rel="stylesheet" href="/app.css" precedence="default"/></head>'
    );
    expect(renderToStaticMarkup(element)).toBe(
      '<head><title>Page</title><meta name="description" content="desc"/><link rel="stylesheet" href="/app.css" precedence="default"/></head>'
    );
  });

  it('aligns select value with selected options during SSR', () => {
    const single = createElement(
      'select',
      { value: 'b', defaultValue: 'c' },
      createElement('option', { value: 'a' }, 'A'),
      createElement('option', { value: 'b' }, 'B')
    );
    const singleHtml = renderToString(single);
    expect(singleHtml.startsWith('<select>')).toBe(true);
    expect(singleHtml).not.toContain('defaultValue');
    expect(singleHtml).toContain('<option value="a">A</option>');
    expect(singleHtml).toContain('<option value="b" selected>B</option>');

    const multiple = createElement(
      'select',
      { multiple: true, value: ['a', 'c'] },
      createElement('option', { value: 'a' }, 'A'),
      createElement(
        'optgroup',
        { label: 'g' },
        createElement('option', { value: 'c' }, 'C')
      ),
      createElement('option', { value: 'b' }, 'B')
    );
    const multipleHtml = renderToString(multiple);
    expect(multipleHtml).toContain('<option value="a" selected>A</option>');
    expect(multipleHtml).toContain('<option value="c" selected>C</option>');
    expect(multipleHtml).toContain('<option value="b">B</option>');
  });

  it('maps textarea/input defaultValue and defaultChecked during SSR', () => {
    expect(
      renderToString(
        createElement('textarea', { defaultValue: 'def', value: undefined })
      )
    ).toBe('<textarea>def</textarea>');
    expect(
      renderToString(
        createElement('textarea', { value: 'value', defaultValue: 'def' })
      )
    ).toBe('<textarea>value</textarea>');
    expect(
      renderToString(
        createElement('input', { defaultValue: 'foo', defaultChecked: true })
      )
    ).toBe('<input value="foo" checked/>');
  });

  it('renders legacy node streams', async () => {
    const element = createElement('section', { className: 'hero' }, 'hello');
    await expect(collectStream(renderToNodeStream(element))).resolves.toBe(
      '<section class="hero">hello</section>'
    );
    await expect(
      collectStream(renderToStaticNodeStream(element))
    ).resolves.toBe('<section class="hero">hello</section>');
  });

  it('renders pipeable streams and invokes readiness callbacks', async () => {
    const target = createWritable();
    const calls: string[] = [];
    const element = createElement('main', null, 'streamed');
    const stream = renderToPipeableStream(element, {
      onShellReady() {
        calls.push('shell');
        stream.pipe(target.writable);
      },
      onAllReady() {
        calls.push('all');
      },
    });
    await new Promise<void>((resolve) =>
      target.writable.on('finish', () => resolve())
    );
    expect(calls).toEqual(['shell', 'all']);
    expect(target.html).toBe('<main>streamed</main>');
  });

  it('appends bootstrap scripts and modules before closing body', async () => {
    const target = createWritable();
    const element = createElement(
      'html',
      null,
      createElement('body', null, createElement('div', null, 'app'))
    );
    const stream = renderToPipeableStream(element, {
      nonce: 'abc',
      bootstrapScriptContent: 'window.__DATA__=1',
      bootstrapScripts: [
        { src: '/main.js', integrity: 'sha256-x', crossOrigin: 'anonymous' },
      ],
      bootstrapModules: ['/entry.mjs'],
      onShellReady() {
        stream.pipe(target.writable);
      },
    });
    await new Promise<void>((resolve) =>
      target.writable.on('finish', () => resolve())
    );
    expect(target.html).toBe(
      '<!DOCTYPE html><html><head>' +
        '<link rel="preload" as="script" fetchPriority="low" nonce="abc" href="/main.js" integrity="sha256-x" crossorigin="anonymous"/>' +
        '<link rel="modulepreload" fetchPriority="low" nonce="abc" href="/entry.mjs"/>' +
        '</head><body><div>app</div>' +
        '<script nonce="abc" id="_R_">window.__DATA__=1</script>' +
        '<script src="/main.js" nonce="abc" integrity="sha256-x" crossorigin="anonymous" async=""></script>' +
        '<script type="module" src="/entry.mjs" nonce="abc" async=""></script></body></html>'
    );
  });

  it('reports errors through callbacks when pipeable stream rendering fails', async () => {
    function Broken(): never {
      throw new Error('ssr boom');
    }
    const onError = vi.fn();
    const onShellError = vi.fn();
    const onShellReady = vi.fn();
    const stream = renderToPipeableStream(createElement(Broken), {
      onError,
      onShellError,
      onShellReady,
    });
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(onShellReady).not.toHaveBeenCalled();
    expect(onError).toHaveBeenCalledTimes(1);
    expect(onShellError).toHaveBeenCalledTimes(1);
    expect(String(onShellError.mock.calls[0][0])).toContain('ssr boom');
    stream.abort();
  });

  it('calls onShellError when aborted before the shell is ready', async () => {
    const onShellError = vi.fn();
    const onError = vi.fn();
    const stream = renderToPipeableStream(createElement('div', null, 'late'), {
      onError,
      onShellError,
    });
    stream.abort(new Error('cancelled'));
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(onError).toHaveBeenCalledTimes(1);
    expect(onShellError).toHaveBeenCalledTimes(1);
    expect(String(onShellError.mock.calls[0][0])).toContain('cancelled');
  });

  it('renders web readable streams with allReady', async () => {
    const element = createElement('article', null, 'web stream');
    const stream = await renderToReadableStream(element, {
      bootstrapScripts: ['/app.js'],
    });
    await stream.allReady;
    const reader = stream.getReader();
    const decoder = new TextDecoder();
    let html = '';
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      html += decoder.decode(value, { stream: true });
    }
    html += decoder.decode();
    expect(html).toBe(
      '<link rel="preload" as="script" fetchPriority="low" href="/app.js"/>' +
        '<article>web stream</article><script src="/app.js" async=""></script>'
    );
  });

  it('renders ready Suspense children on the server', () => {
    const element = createElement(
      Suspense,
      { fallback: createElement('span', null, 'loading') },
      createElement('p', null, 'ready')
    );
    const html = renderToString(element);
    expect(html).toContain('<p>ready</p>');
    expect(html).not.toContain('loading');
    // Static markup drops Vue hydration anchors.
    expect(renderToStaticMarkup(element)).toBe('<p>ready</p>');
  });

  it('keeps default server export aligned with named exports', () => {
    expect(server.version).toBe(version);
    expect(server.renderToString).toBe(renderToString);
    expect(server.renderToStaticMarkup).toBe(renderToStaticMarkup);
    expect(server.renderToNodeStream).toBe(renderToNodeStream);
    expect(server.renderToStaticNodeStream).toBe(renderToStaticNodeStream);
    expect(server.renderToPipeableStream).toBe(renderToPipeableStream);
    expect(server.renderToReadableStream).toBe(renderToReadableStream);
  });
});
