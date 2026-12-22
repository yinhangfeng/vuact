import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import React, { Suspense, act, startTransition } from 'vuact';
import { createRoot } from '../root';

function resources() {
  return [...document.head.querySelectorAll('link[data-precedence]')];
}

describe('React 19 client Float resource semantics', () => {
  const roots: Array<{ unmount(): void }> = [];

  beforeEach(() => {
    document.head.innerHTML = '';
    document.body.innerHTML = '';
  });

  afterEach(() => {
    for (const root of roots.splice(0)) {
      root.unmount();
    }
    document.head.innerHTML = '';
    document.body.innerHTML = '';
  });

  function mount(initial: any) {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    roots.push(root);
    root.render(initial);
    return { container, root };
  }

  it('inserts stylesheet resources in precedence order and retains them after unmount', async () => {
    const { root } = mount(
      React.createElement(
        React.Fragment,
        null,
        React.createElement('link', {
          rel: 'stylesheet',
          href: 'a.css',
          precedence: 'one',
        }),
        React.createElement('link', {
          rel: 'stylesheet',
          href: 'b.css',
          precedence: 'two',
        }),
        React.createElement('link', {
          rel: 'stylesheet',
          href: 'c.css',
          precedence: 'one',
        })
      )
    );
    await act(() => {});

    expect(resources().map((el) => el.getAttribute('href'))).toEqual([
      'a.css',
      'c.css',
      'b.css',
    ]);

    await act(() => root.unmount());
    roots.length = 0;
    expect(resources().map((el) => el.getAttribute('href'))).toEqual([
      'a.css',
      'c.css',
      'b.css',
    ]);
  });

  it('dedupes repeated resources and adopts an existing document stylesheet', async () => {
    const existing = document.createElement('link');
    existing.rel = 'stylesheet';
    existing.href = 'existing.css';
    existing.setAttribute('data-precedence', 'default');
    document.head.appendChild(existing);

    const { root } = mount(
      React.createElement(
        React.Suspense,
        { fallback: 'loading' },
        React.createElement('link', {
          rel: 'stylesheet',
          href: 'existing.css',
          precedence: 'default',
        }),
        React.createElement('link', {
          rel: 'stylesheet',
          href: 'new.css',
          precedence: 'default',
        }),
        React.createElement('link', {
          rel: 'stylesheet',
          href: 'new.css',
          precedence: 'default',
        }),
        React.createElement('span', null, 'ready')
      )
    );
    await act(() => {});

    expect(
      document.head.querySelectorAll('link[href="existing.css"]')
    ).toHaveLength(1);
    expect(document.head.querySelectorAll('link[href="new.css"]')).toHaveLength(
      1
    );
    expect(root).toBeTruthy();
  });

  it('suspends an initial boundary until a stylesheet loads', async () => {
    const { container } = mount(
      React.createElement(
        Suspense,
        { fallback: React.createElement('span', null, 'loading') },
        React.createElement('link', {
          rel: 'stylesheet',
          href: 'blocking.css',
          precedence: 'default',
        }),
        React.createElement('span', null, 'ready')
      )
    );
    await act(() => {});

    expect(container.textContent).toBe('loading');
    const link = document.head.querySelector(
      'link[href="blocking.css"]'
    ) as HTMLLinkElement;
    expect(link).not.toBeNull();

    await act(() => {
      link.dispatchEvent(new Event('load'));
    });
    expect(container.textContent).toBe('ready');
  });

  it('reveals a suspended boundary when a stylesheet errors', async () => {
    const { container } = mount(
      React.createElement(
        Suspense,
        { fallback: React.createElement('span', null, 'loading') },
        React.createElement('link', {
          rel: 'stylesheet',
          href: 'error.css',
          precedence: 'default',
        }),
        React.createElement('span', null, 'ready')
      )
    );
    await act(() => {});
    expect(container.textContent).toBe('loading');

    const link = document.head.querySelector(
      'link[href="error.css"]'
    ) as HTMLLinkElement;
    await act(() => {
      link.dispatchEvent(new Event('error'));
    });
    expect(container.textContent).toBe('ready');
  });

  it('keeps transition content until a new stylesheet resource loads', async () => {
    function App({ next }: { next: boolean }) {
      return React.createElement(
        Suspense,
        { fallback: React.createElement('span', null, 'loading') },
        next
          ? React.createElement(
              React.Fragment,
              null,
              React.createElement('link', {
                rel: 'stylesheet',
                href: 'next.css',
                precedence: 'default',
              }),
              React.createElement('span', null, 'next')
            )
          : React.createElement('span', null, 'initial')
      );
    }

    const { container, root } = mount(
      React.createElement(App, { next: false })
    );
    await act(() => {});
    expect(container.textContent).toBe('initial');

    await act(() => {
      startTransition(() => {
        root.render(React.createElement(App, { next: true }));
      });
    });
    expect(container.textContent).toBe('initial');

    const link = document.head.querySelector(
      'link[href="next.css"]'
    ) as HTMLLinkElement;
    expect(link).not.toBeNull();
    await act(() => {
      link.dispatchEvent(new Event('load'));
    });
    expect(container.textContent).toBe('next');
  });
});
