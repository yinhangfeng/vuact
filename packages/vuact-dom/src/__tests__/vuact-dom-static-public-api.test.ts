import { describe, expect, it, vi } from 'vitest';
import { createElement } from 'vuact';
import staticServer, { prerender, prerenderToNodeStream } from '../static';
import staticBrowser, {
  prerender as prerenderBrowser,
} from '../static.browser';
import browserServer, {
  renderToReadableStream,
  renderToStaticMarkup,
  renderToString,
} from '../server.browser';

async function readReadableStream(stream: ReadableStream) {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let html = '';
  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }
    html += decoder.decode(value as Uint8Array, { stream: true });
  }
  html += decoder.decode();
  return html;
}

async function collectNodeStream(stream: NodeJS.ReadableStream) {
  const chunks: string[] = [];
  for await (const chunk of stream as any) {
    chunks.push(String(chunk));
  }
  return chunks.join('');
}

describe('vuact-dom static and browser server public api', () => {
  it('prerenders to a web readable stream', async () => {
    const result = await prerender(createElement('div', null, 'hello world'));
    await expect(readReadableStream(result.prelude)).resolves.toBe(
      '<div>hello world</div>'
    );
  });

  it('prerenders to a node stream', async () => {
    const result = await prerenderToNodeStream(
      createElement('div', null, 'hello world')
    );
    await expect(collectNodeStream(result.prelude)).resolves.toBe(
      '<div>hello world</div>'
    );
  });

  it('injects bootstrap scripts in prerender results', async () => {
    const element = createElement('div', null, 'app');
    const options = {
      bootstrapScriptContent: 'INIT();',
      bootstrapScripts: ['/init.js'],
      bootstrapModules: ['/init.mjs'],
    };
    const webResult = await prerender(element, options);
    const expected =
      '<link rel="preload" as="script" fetchPriority="low" href="/init.js"/>' +
      '<link rel="modulepreload" fetchPriority="low" href="/init.mjs"/>' +
      '<div>app</div><script id="_R_">INIT();</script>' +
      '<script src="/init.js" async=""></script>' +
      '<script type="module" src="/init.mjs" async=""></script>';
    await expect(readReadableStream(webResult.prelude)).resolves.toBe(expected);
    const nodeResult = await prerenderToNodeStream(element, options);
    await expect(collectNodeStream(nodeResult.prelude)).resolves.toBe(expected);
  });

  it('invokes onError and rejects when prerender fails', async () => {
    function Broken(): never {
      throw new Error('prerender boom');
    }
    const onError = vi.fn();
    await expect(prerender(createElement(Broken), { onError })).rejects.toThrow(
      'prerender boom'
    );
    expect(onError).toHaveBeenCalledTimes(1);
    expect(String(onError.mock.calls[0][0])).toContain('prerender boom');
  });

  it('resolves an empty prelude for already aborted prerenders', async () => {
    const controller = new AbortController();
    controller.abort(new Error('stop'));
    const onError = vi.fn();
    const result = await prerender(createElement('div'), {
      signal: controller.signal,
      onError,
    });
    await expect(readReadableStream(result.prelude)).resolves.toBe('');
    expect(onError).toHaveBeenCalledTimes(1);
    expect(String(onError.mock.calls[0][0])).toContain('stop');
  });

  it('supports the browser static entry', async () => {
    const result = await prerenderBrowser(
      createElement('span', null, 'browser')
    );
    await expect(readReadableStream(result.prelude)).resolves.toBe(
      '<span>browser</span>'
    );
    expect(typeof staticBrowser.prerender).toBe('function');
    expect(staticServer.prerenderToNodeStream).toBe(prerenderToNodeStream);
  });

  it('supports the browser server entry', async () => {
    const element = createElement('p', null, 'edge');
    expect(browserServer.renderToString(element)).toBe('<p>edge</p>');
    expect(browserServer.renderToStaticMarkup(element)).toBe('<p>edge</p>');
    expect(renderToString(element)).toBe('<p>edge</p>');
    expect(renderToStaticMarkup(element)).toBe('<p>edge</p>');
    const stream = await renderToReadableStream(element, {
      bootstrapScripts: ['/edge.js'],
    });
    await stream.allReady;
    await expect(readReadableStream(stream)).resolves.toBe(
      '<link rel="preload" as="script" fetchPriority="low" href="/edge.js"/>' +
        '<p>edge</p><script src="/edge.js" async=""></script>'
    );
  });

  it('emits doctype and an empty head for html document roots', async () => {
    const result = await prerender(
      createElement('html', null, createElement('body', null, 'hello'))
    );
    await expect(readReadableStream(result.prelude)).resolves.toBe(
      '<!DOCTYPE html><html><head></head><body>hello</body></html>'
    );
  });

  it('reports browser readable stream errors through onError', async () => {
    function Broken(): never {
      throw new Error('browser stream boom');
    }
    const onError = vi.fn();
    const stream = await renderToReadableStream(createElement(Broken), {
      onError,
    });
    await expect(readReadableStream(stream)).rejects.toThrow(
      'browser stream boom'
    );
    expect(onError).toHaveBeenCalledTimes(1);
  });
});
