import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import React, { act } from 'vuact';
import type { ReactElement } from 'react';
import { createRoot } from '../root';

type TestRoot = ReturnType<typeof createRoot>;

describe('review fixes: document singletons', () => {
  const roots: TestRoot[] = [];

  beforeEach(() => {
    document.head.innerHTML = '';
    document.body.innerHTML = '';
  });

  afterEach(() => {
    for (const root of roots.splice(0)) {
      root.unmount();
    }
    vi.restoreAllMocks();
  });

  async function mountDoc(
    doc: Document,
    element: ReactElement
  ): Promise<TestRoot> {
    const root = createRoot(doc as any);
    roots.push(root);
    await act(() => root.render(element));
    return root;
  }

  function bodyTree(
    bodyProps: Record<string, unknown> | null,
    ...children: ReactElement[]
  ) {
    return React.createElement(
      'html',
      null,
      React.createElement('head', null),
      React.createElement('body', bodyProps, ...children)
    );
  }

  it('applies singleton attributes and event listeners, retains resource nodes, and rolls managed state back on release', async () => {
    const doc = document.implementation.createHTMLDocument('');

    // Retained resource nodes survive acquisition and release.
    const retainedStyle = doc.createElement('style');
    retainedStyle.textContent = 'body { color: red }';
    doc.body.appendChild(retainedStyle);
    const retainedScript = doc.createElement('script');
    retainedScript.textContent = 'window.__x = 1';
    doc.body.appendChild(retainedScript);
    const retainedLink = doc.createElement('link');
    retainedLink.rel = 'stylesheet';
    retainedLink.href = '/third-party.css';
    doc.head.appendChild(retainedLink);
    // Stale non-resource content is cleared on acquisition.
    const staleDiv = doc.createElement('div');
    staleDiv.textContent = 'stale';
    doc.body.appendChild(staleDiv);

    const onClick = vi.fn();
    const root = await mountDoc(
      doc,
      bodyTree(
        { className: 'app', 'data-owned': '1', onClick },
        React.createElement('div', null, 'hello')
      )
    );

    expect(doc.body.getAttribute('class')).toBe('app');
    expect(doc.body.getAttribute('data-owned')).toBe('1');
    expect((doc.body as any).onclick).toBe(onClick);
    expect(doc.body.querySelector('div')?.textContent).toBe('hello');

    // Retained nodes kept; stale non-resource node removed.
    expect(doc.body.contains(retainedStyle)).toBe(true);
    expect(doc.body.contains(retainedScript)).toBe(true);
    expect(doc.head.contains(retainedLink)).toBe(true);
    expect(doc.body.contains(staleDiv)).toBe(false);

    // Releasing the owners rolls back managed attributes and listeners;
    // retained resource nodes persist.
    await act(() => root.render(React.createElement('html')));
    expect(doc.body.getAttribute('class')).toBeNull();
    expect(doc.body.getAttribute('data-owned')).toBeNull();
    expect((doc.body as any).onclick).toBeNull();
    expect(doc.body.contains(retainedStyle)).toBe(true);
    expect(doc.body.contains(retainedScript)).toBe(true);
  });

  it('manages dangerouslySetInnerHTML: sets it, clears it when switching to children, and rolls back on release', async () => {
    const doc = document.implementation.createHTMLDocument('');

    const root = await mountDoc(
      doc,
      bodyTree({
        dangerouslySetInnerHTML: { __html: '<span>managed</span>' },
      })
    );
    expect(doc.body.innerHTML).toBe('<span>managed</span>');

    // Switching back to slotted children clears the imperative HTML.
    await act(() =>
      root.render(bodyTree(null, React.createElement('i', null, 'plain child')))
    );
    expect(doc.body.innerHTML).not.toContain('managed');
    expect(doc.body.querySelector('i')?.textContent).toBe('plain child');

    // Re-apply imperative HTML, then release: it is cleared on rollback.
    await act(() =>
      root.render(
        bodyTree({
          dangerouslySetInnerHTML: { __html: '<b>managed again</b>' },
        })
      )
    );
    expect(doc.body.innerHTML).toBe('<b>managed again</b>');

    await act(() => root.render(React.createElement('html')));
    expect(doc.body.innerHTML).toBe('');
  });

  it('supports multiple stacked owners and restores the previous owner props when the newer one releases', async () => {
    const doc = document.implementation.createHTMLDocument('');
    const firstClick = vi.fn();
    const secondClick = vi.fn();

    const root = await mountDoc(
      doc,
      bodyTree({ className: 'owner-a', onClick: firstClick })
    );
    expect(doc.body.getAttribute('class')).toBe('owner-a');
    expect((doc.body as any).onclick).toBe(firstClick);

    // A second owner stacks on top of the first.
    await act(() =>
      root.render(
        React.createElement(
          'html',
          null,
          React.createElement('head', null),
          React.createElement('body', {
            className: 'owner-a',
            onClick: firstClick,
          }),
          React.createElement('body', {
            className: 'owner-b',
            onClick: secondClick,
          })
        )
      )
    );
    expect(doc.body.getAttribute('class')).toBe('owner-b');
    expect((doc.body as any).onclick).toBe(secondClick);

    // Releasing the newer owner restores the previous owner's props/listener.
    await act(() =>
      root.render(bodyTree({ className: 'owner-a', onClick: firstClick }))
    );
    expect(doc.body.getAttribute('class')).toBe('owner-a');
    expect((doc.body as any).onclick).toBe(firstClick);

    await act(() => root.render(React.createElement('html')));
    expect(doc.body.getAttribute('class')).toBeNull();
    expect((doc.body as any).onclick).toBeNull();
  });

  it('keeps externally added style properties while rolling back managed ones', async () => {
    const doc = document.implementation.createHTMLDocument('');
    const root = await mountDoc(doc, bodyTree({ style: { color: 'red' } }));

    expect(doc.body.style.color).toBe('red');
    // External code adds its own inline style while React owns the singleton.
    doc.body.style.backgroundColor = 'blue';

    await act(() => root.render(React.createElement('html')));

    // Managed style rolled back; external property retained.
    expect(doc.body.style.color).toBe('');
    expect(doc.body.style.backgroundColor).toBe('blue');
  });
});
