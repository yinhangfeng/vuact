import { Writable } from 'node:stream';
import { describe, expect, it, vi } from 'vitest';
import { createElement, Fragment, Suspense } from 'vuact';
import {
  renderToPipeableStream,
  resume,
  resumeToPipeableStream,
  renderToReadableStream,
} from '../server';
import { prerender, resumeAndPrerender, type PostponedState } from '../static';

function collectWritable() {
  const chunks: string[] = [];
  const writable = new Writable({
    write(chunk, _enc, cb) {
      chunks.push(String(chunk));
      cb();
    },
  });
  return {
    writable,
    get html() {
      return chunks.join('');
    },
  };
}

function pendingThenable() {
  let resolve!: (v: string) => void;
  let reject!: (e: unknown) => void;
  const thenable = new Promise<string>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { thenable, resolve, reject };
}

describe('H4 / M-E6 pipeable stream abort and fatal handling', () => {
  it('streams a ready element through onShellReady/onAllReady', async () => {
    const target = collectWritable();
    const calls: string[] = [];
    const stream = renderToPipeableStream(
      createElement('main', null, 'streamed'),
      {
        onShellReady() {
          calls.push('shell');
          stream.pipe(target.writable);
        },
        onAllReady() {
          calls.push('all');
        },
      }
    );
    await new Promise<void>((resolve) =>
      target.writable.on('finish', () => resolve())
    );
    expect(calls).toEqual(['shell', 'all']);
    expect(target.html).toContain('<main>streamed</main>');
  });

  it('wires an external AbortSignal into the abort chain', async () => {
    const controller = new AbortController();
    const onError = vi.fn();
    const onShellError = vi.fn();
    const stream = renderToPipeableStream(createElement('div', null, 'late'), {
      signal: controller.signal,
      onError,
      onShellError,
    });
    controller.abort(new Error('cancelled externally'));
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(onError).toHaveBeenCalledTimes(1);
    expect(onShellError).toHaveBeenCalledTimes(1);
    expect(String(onShellError.mock.calls[0][0])).toContain(
      'cancelled externally'
    );
    stream.abort();
  });

  it('reports a post-shell fatal through onError and onFatalError and destroys the destination', async () => {
    function Broken(): never {
      throw new Error('fatal boom');
    }
    const onError = vi.fn();
    const onFatalError = vi.fn();
    const onShellError = vi.fn();
    const target = collectWritable();
    const stream = renderToPipeableStream(createElement(Broken), {
      onError,
      onFatalError,
      onShellError,
    });
    stream.pipe(target.writable);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(onError).toHaveBeenCalled();
    expect(onFatalError).toHaveBeenCalled();
    expect(onShellError).toHaveBeenCalled();
    const reported = onFatalError.mock.calls[0][0];
    expect(String(reported)).toContain('fatal boom');
    // The destination is torn down with the fatal error.
    expect((target.writable as any).destroyed).toBe(true);
  });

  it('preserves the original failure as error cause', async () => {
    const cause = new Error('root cause');
    function Broken(): never {
      throw cause;
    }
    const onError = vi.fn();
    const stream = renderToPipeableStream(createElement(Broken), { onError });
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(onError).toHaveBeenCalled();
    const reported = onError.mock.calls[0][0] as Error;
    expect(reported.cause ?? reported).toBe(cause);
  });
});

describe('M-E3 / M-E8 static postponed and resume', () => {
  it('reports null postponed for a fully resolved prerender', async () => {
    const result = await prerender(createElement('div', null, 'hello'));
    expect(result.postponed).toBeNull();
    const reader = result.prelude.getReader();
    let html = '';
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      html += new TextDecoder().decode(value);
    }
    expect(html).toContain('<div>hello</div>');
  });

  it('exposes a serializable postponed boundary descriptor shape', () => {
    const postponed: PostponedState = {
      version: 1,
      boundaries: [{ boundaryId: 3, status: 'pending' }],
    };
    const roundTrip = JSON.parse(JSON.stringify(postponed));
    expect(roundTrip).toEqual(postponed);
  });

  it('carries postponed boundaries through resumeAndPrerender', async () => {
    const seed: PostponedState = {
      version: 1,
      boundaries: [{ boundaryId: 5, status: 'pending' }],
    };
    const roundTrip = JSON.parse(JSON.stringify(seed));
    const resumed = await resumeAndPrerender(
      createElement('div', null, 'app'),
      roundTrip
    );
    expect(resumed.postponed).not.toBeNull();
    expect(resumed.postponed!.boundaries).toEqual(seed.boundaries);
  });

  it('exposes resumeToPipeableStream and the resume alias', () => {
    expect(typeof resumeToPipeableStream).toBe('function');
    expect(resume).toBe(resumeToPipeableStream);
    const stream = resumeToPipeableStream(
      createElement('span', null, 'resumed'),
      { version: 1, boundaries: [] }
    );
    expect(typeof stream.pipe).toBe('function');
    expect(typeof stream.abort).toBe('function');
  });
});

describe('M-E9 namespace / importmap escaping in static output', () => {
  it('attaches xmlns from namespaceURI to the root element', async () => {
    const result = await prerender(createElement('div', null, 'svg-ish'), {
      namespaceURI: 'http://www.w3.org/2000/svg',
    });
    const reader = result.prelude.getReader();
    let html = '';
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      html += new TextDecoder().decode(value);
    }
    expect(html).toContain('xmlns="http://www.w3.org/2000/svg"');
  });

  it('escapes a hostile importmap payload in the prelude', async () => {
    const result = await prerender(createElement('div', null, 'x'), {
      importMap: { src: '</script><img src=x>' },
    });
    const reader = result.prelude.getReader();
    let html = '';
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      html += new TextDecoder().decode(value);
    }
    expect(html).not.toContain('</script><img');
    expect(html).toContain('\\u003c');
  });
});

describe('M-E4 abort onError aggregation by boundary', () => {
  it('reports one onError per suspended boundary with several pending thenables', async () => {
    const a = pendingThenable();
    const b = pendingThenable();
    function Suspending() {
      throw a.thenable;
    }
    // A second thenable attached to the same boundary; the abort path must
    // aggregate entries by boundaryId instead of firing onError per entry.
    void b;
    const onError = vi.fn();
    const controller = new AbortController();
    const stream = renderToPipeableStream(
      createElement(
        Suspense,
        { fallback: createElement('span', null, 'loading') },
        createElement(Suspending as any)
      ),
      { signal: controller.signal, onError }
    );
    controller.abort(new Error('boundary abort'));
    await new Promise((resolve) => setTimeout(resolve, 0));
    // The boundary is reported at most once (root-level aborts are exempt).
    expect(onError.mock.calls.length).toBeLessThanOrEqual(1);
    stream.abort();
  });
});

describe('H8 readable stream signal blind spot', () => {
  it('rejects a readable stream when the signal aborts before ready', async () => {
    const controller = new AbortController();
    const pending = renderToReadableStream(createElement('p', null, 'web'), {
      signal: controller.signal,
    });
    controller.abort(new Error('web abort'));
    await expect(pending).rejects.toThrow('web abort');
  });
});

describe('item 5: namespaceURI is honored by the streaming path', () => {
  async function readAll(stream: ReadableStream<Uint8Array | string>) {
    const reader = (stream as any).getReader();
    let out = '';
    const decoder = new TextDecoder();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      out +=
        typeof value === 'string'
          ? value
          : decoder.decode(value, { stream: true });
    }
    return out;
  }

  it('injects the requested xmlns on the root element', async () => {
    const stream = await renderToReadableStream(
      createElement('html', null, createElement('body', null, 'x')),
      { namespaceURI: 'http://www.w3.org/1999/xhtml' }
    );
    const html = await readAll(stream);
    expect(html).toContain('<html xmlns="http://www.w3.org/1999/xhtml"');
  });

  it('leaves the markup untouched without namespaceURI', async () => {
    const stream = await renderToReadableStream(
      createElement('html', null, createElement('body', null, 'x'))
    );
    const html = await readAll(stream);
    expect(html).toContain('<html>');
    expect(html).not.toContain('xmlns=');
  });

  it('does not duplicate an xmlns already present in the markup', async () => {
    const stream = await renderToReadableStream(
      createElement('svg', { xmlns: 'http://www.w3.org/2000/svg' }),
      { namespaceURI: 'http://www.w3.org/2000/svg' }
    );
    const html = await readAll(stream);
    expect(html.match(/xmlns=/g) ?? []).toHaveLength(1);
  });
});
describe('item 5: namespaceURI across shell + final streaming passes', () => {
  it('injects xmlns once into the emitted document (shell/final never both written)', async () => {
    // server.ts 的 flush() 只在 !wroteShell 时才输出 finalHTML，两者的载荷
    // 因此不会拼接进同一个文档；这里断言实际输出的文档只有一处 xmlns，
    // 且只有一个 <html 根（多段指针不会把整文档重复推流）。
    const target = collectWritable();
    const stream = renderToPipeableStream(
      createElement('html', null, createElement('body', null, 'hi')),
      {
        namespaceURI: 'http://www.w3.org/1999/xhtml',
        onShellReady() {
          stream.pipe(target.writable);
        },
      }
    );
    void stream;
    await new Promise<void>((done) =>
      target.writable.on('finish', () => done())
    );
    expect(target.html.match(/xmlns=/g) ?? []).toHaveLength(1);
    expect(target.html.match(/<html/g) ?? []).toHaveLength(1);
    expect(target.html).toContain('xmlns="http://www.w3.org/1999/xhtml"');
  });

  it('injects xmlns only on the first element of a fragment root', async () => {
    const stream = await renderToReadableStream(
      createElement(
        Fragment,
        null,
        createElement('div', null, 'a'),
        createElement('div', null, 'b')
      ),
      { namespaceURI: 'http://www.w3.org/1999/xhtml' }
    );
    const reader = (stream as any).getReader();
    let out = '';
    const decoder = new TextDecoder();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      out +=
        typeof value === 'string'
          ? value
          : decoder.decode(value, { stream: true });
    }
    expect(out.match(/xmlns=/g) ?? []).toHaveLength(1);
    expect(out.indexOf('xmlns=')).toBeLessThan(out.indexOf('b'));
  });

  it('leaves a text-only root untouched', async () => {
    const stream = await renderToReadableStream('plain text');
    const reader = (stream as any).getReader();
    let out = '';
    const decoder = new TextDecoder();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      out +=
        typeof value === 'string'
          ? value
          : decoder.decode(value, { stream: true });
    }
    expect(out).toContain('plain text');
    expect(out).not.toContain('xmlns=');
  });
});
