import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import React, { act } from 'vuact';
import type { ReactElement } from 'react';
import { createRoot } from '../root';

describe('review fixes: document metadata adoption', () => {
  const roots: Array<ReturnType<typeof createRoot>> = [];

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
    return { container, root };
  }

  function headElements(selector: string) {
    return [...document.head.querySelectorAll(selector)];
  }

  it('M-D5: adopts an existing SSR meta element instead of creating a duplicate', async () => {
    const existing = document.createElement('meta');
    existing.setAttribute('name', 'description');
    existing.setAttribute('content', 'server-rendered');
    existing.setAttribute('data-ssr', '1');
    document.head.appendChild(existing);

    await mount(
      React.createElement(
        'div',
        null,
        React.createElement('meta', {
          name: 'description',
          content: 'server-rendered',
        })
      )
    );

    const metas = headElements('meta[name="description"]');
    expect(metas).toHaveLength(1);
    // The pre-existing SSR node is reused rather than cloned.
    expect(metas[0]).toBe(existing);
    expect(metas[0].getAttribute('content')).toBe('server-rendered');
    expect(metas[0].getAttribute('data-ssr')).toBe('1');
  });

  it('M-D5: adopts an existing SSR title and matches by text content', async () => {
    const existing = document.createElement('title');
    existing.textContent = 'server title';
    document.head.appendChild(existing);

    await mount(
      React.createElement(
        'div',
        null,
        React.createElement('title', null, 'server title')
      )
    );

    const titles = headElements('title');
    expect(titles).toHaveLength(1);
    expect(titles[0]).toBe(existing);
    expect(titles[0].textContent).toBe('server title');
  });

  it('M-D5: adopts an existing SSR non-stylesheet link by href', async () => {
    const existing = document.createElement('link');
    existing.setAttribute('rel', 'canonical');
    existing.setAttribute('href', '/canonical');
    document.head.appendChild(existing);

    await mount(
      React.createElement(
        'div',
        null,
        React.createElement('link', { rel: 'canonical', href: '/canonical' })
      )
    );

    const links = headElements('link[rel="canonical"]');
    expect(links).toHaveLength(1);
    expect(links[0]).toBe(existing);
    expect(links[0].getAttribute('href')).toBe('/canonical');
  });

  it('M-D5: does not adopt an existing node when an attribute differs', async () => {
    const existing = document.createElement('meta');
    existing.setAttribute('name', 'description');
    existing.setAttribute('content', 'server-rendered');
    document.head.appendChild(existing);

    await mount(
      React.createElement(
        'div',
        null,
        React.createElement('meta', {
          name: 'description',
          content: 'client-rendered',
        })
      )
    );

    const metas = headElements('meta[name="description"]');
    expect(metas).toHaveLength(2);
    expect(metas[0]).toBe(existing);
    expect(metas[1].getAttribute('content')).toBe('client-rendered');
  });
});
