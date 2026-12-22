import { describe, expect, it } from 'vitest';
import { createElement } from 'vuact';
import server, {
  renderToNodeStream,
  renderToPipeableStream,
  renderToStaticMarkup,
  renderToStaticNodeStream,
  renderToString,
  version,
} from '../server';

describe('vuact-dom server public api', () => {
  it('renders React elements to SSR HTML through Vue server renderer', async () => {
    await expect(
      renderToString(
        createElement('section', {
          className: 'hero',
          style: {
            height: 10,
          },
        })
      )
    ).resolves.toBe('<section class="hero" style="height:10px;"></section>');
  });

  it('strips suppressHydrationWarning and suppressContentEditableWarning props', async () => {
    await expect(
      renderToString(
        createElement('span', {
          suppressHydrationWarning: true,
          suppressContentEditableWarning: true,
        })
      )
    ).resolves.toBe('<span></span>');
  });

  it('omits the style attribute when every React style value is nullish', async () => {
    await expect(
      renderToString(
        createElement('div', {
          style: { backgroundColor: null, display: undefined },
        })
      )
    ).resolves.toBe('<div></div>');
  });

  it('keeps unimplemented server streaming APIs as explicit no-ops', () => {
    expect(renderToStaticMarkup()).toBeUndefined();
    expect(renderToNodeStream()).toBeUndefined();
    expect(renderToStaticNodeStream()).toBeUndefined();
    expect(renderToPipeableStream()).toBeUndefined();
  });

  it('keeps default server export aligned with named exports', () => {
    expect(server.version).toBe(version);
    expect(server.renderToString).toBe(renderToString);
    expect(server.renderToStaticMarkup).toBe(renderToStaticMarkup);
    expect(server.renderToNodeStream).toBe(renderToNodeStream);
    expect(server.renderToStaticNodeStream).toBe(renderToStaticNodeStream);
    expect(server.renderToPipeableStream).toBe(renderToPipeableStream);
  });
});
