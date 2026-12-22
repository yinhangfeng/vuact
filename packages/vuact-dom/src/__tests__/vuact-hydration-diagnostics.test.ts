import { afterEach, describe, expect, it, vi } from 'vitest';
import React, { act } from 'vuact';
import { hydrateRoot } from '../root';

describe('client hydration diagnostics', () => {
  const roots: Array<{ unmount(): void }> = [];

  afterEach(() => {
    for (const root of roots.splice(0)) {
      root.unmount();
    }
    vi.restoreAllMocks();
  });

  function hydrate(container: HTMLElement, element: any, options: any = {}) {
    const root = hydrateRoot(container, element, options);
    roots.push(root);
    return root;
  }

  it('does not report warnings for matching markup', async () => {
    const errors: string[] = [];
    const spy = vi.spyOn(console, 'error').mockImplementation((...args) => {
      errors.push(args.map(String).join(' '));
    });
    const container = document.createElement('div');
    container.innerHTML = '<div class="parent"><span>hello</span></div>';
    document.body.appendChild(container);
    hydrateRoot(
      container,
      React.createElement(
        'div',
        { className: 'parent' },
        React.createElement('span', null, 'hello')
      )
    );
    await act(async () => {});
    expect(spy).not.toHaveBeenCalled();
    expect(errors).toEqual([]);
    container.remove();
  });

  it('reports text mismatches and calls onRecoverableError', async () => {
    const errors: string[] = [];
    vi.spyOn(console, 'error').mockImplementation((...args) => {
      errors.push(args.map(String).join(' '));
    });
    const recoverable: any[] = [];
    const container = document.createElement('div');
    container.innerHTML =
      '<div class="parent"><main class="child">server</main></div>';
    document.body.appendChild(container);
    hydrate(
      container,
      React.createElement(
        'div',
        { className: 'parent' },
        React.createElement('main', { className: 'child' }, 'client')
      ),
      {
        onRecoverableError(error: any, info: any) {
          recoverable.push({ error, info });
        },
      }
    );
    await act(async () => {});
    expect(
      errors.some((line) =>
        line.includes(
          'Text content did not match. Server: "server" Client: "client"'
        )
      )
    ).toBe(true);
    expect(
      errors.some((line) =>
        line.includes('An error occurred during hydration.')
      )
    ).toBe(true);
    expect(recoverable).toHaveLength(1);
    expect(recoverable[0].error.message).toContain(
      'Text content does not match'
    );
    expect(recoverable[0].info.componentStack).toContain('in main');
    container.remove();
  });

  it('captures owner stack during hydration console errors', async () => {
    const originalDev = (globalThis as any).__DEV__;
    (globalThis as any).__DEV__ = true;
    try {
      const errors: string[] = [];
      const ownerStacks: Array<string | null> = [];
      vi.spyOn(console, 'error').mockImplementation((...args) => {
        errors.push(args.map(String).join(' '));
        ownerStacks.push(React.captureOwnerStack());
      });
      let recoverableStack = '';
      const container = document.createElement('div');
      container.innerHTML =
        '<div class="parent"><main class="child">server</main></div>';
      document.body.appendChild(container);
      function Mismatch({ isClient }: any) {
        return React.createElement(
          'div',
          { className: 'parent' },
          React.createElement(
            'main',
            { className: 'child' },
            isClient ? 'client' : 'server'
          )
        );
      }
      hydrate(container, React.createElement(Mismatch, { isClient: true }), {
        onRecoverableError(_error: any, info: any) {
          recoverableStack = info.componentStack;
        },
      });
      await act(async () => {});
      const consolidatedIndex = errors.findIndex((line) =>
        line.includes(
          "Hydration failed because the server rendered text didn't match the client."
        )
      );
      expect(consolidatedIndex).toBeGreaterThanOrEqual(0);
      expect(ownerStacks[consolidatedIndex]).toBe(
        '\n    in main (at **)\n    in Mismatch (at **)'
      );
      expect(recoverableStack).toBe(
        '\n    in main (at **)\n    in Mismatch (at **)'
      );
      container.remove();
    } finally {
      (globalThis as any).__DEV__ = originalDev;
    }
  });

  it('emits consolidated text mismatch diagnosis with tree snapshot', async () => {
    const errors: string[] = [];
    vi.spyOn(console, 'error').mockImplementation((...args) => {
      errors.push(args.map(String).join(' '));
    });
    const container = document.createElement('div');
    container.innerHTML =
      '<div class="parent"><main class="child">server</main></div>';
    document.body.appendChild(container);
    hydrate(
      container,
      React.createElement(
        'div',
        { className: 'parent' },
        React.createElement('main', { className: 'child' }, 'client')
      )
    );
    await act(async () => {});
    const consolidated = errors.find((line) =>
      line.includes(
        "Hydration failed because the server rendered text didn't match the client."
      )
    );
    expect(consolidated).toBeDefined();
    expect(consolidated).toContain('- A server/client branch');
    expect(consolidated).toContain('https://react.dev/link/hydration-mismatch');
    expect(consolidated).toContain('+ client');
    expect(consolidated).toContain('- server');
    expect(consolidated).toContain(
      'Warning: Text content did not match. Server: "server" Client: "client"'
    );
    container.remove();
  });

  it('reports dangerouslySetInnerHTML mismatch in consolidated attribute diff', async () => {
    const errors: string[] = [];
    vi.spyOn(console, 'error').mockImplementation((...args) => {
      errors.push(args.map(String).join(' '));
    });
    const container = document.createElement('div');
    container.innerHTML =
      '<div class="parent"><main class="child"><span>server</span></main></div>';
    document.body.appendChild(container);
    hydrate(
      container,
      React.createElement(
        'div',
        { className: 'parent' },
        React.createElement('main', {
          className: 'child',
          dangerouslySetInnerHTML: { __html: '<span>client</span>' },
        })
      )
    );
    await act(async () => {});
    const consolidated = errors.find((line) =>
      line.includes(
        "A tree hydrated but some attributes of the server rendered HTML didn't match the client properties."
      )
    );
    expect(consolidated).toBeDefined();
    expect(consolidated).toContain('+ __html: "<span>client</span>"');
    expect(consolidated).toContain('- __html: "<span>server</span>"');
    container.remove();
  });

  it('reports prop, missing and extra node mismatches', async () => {
    const errors: string[] = [];
    vi.spyOn(console, 'error').mockImplementation((...args) => {
      errors.push(args.map(String).join(' '));
    });
    const container = document.createElement('div');
    container.innerHTML =
      '<div class="parent"><span class="server">x</span></div>';
    document.body.appendChild(container);
    hydrate(
      container,
      React.createElement(
        'div',
        { className: 'client' },
        React.createElement('span', { className: 'client' }, 'x'),
        React.createElement('strong', null, 'missing')
      )
    );
    await act(async () => {});
    expect(
      errors.some(
        (line) =>
          line.includes(
            'Prop `className` did not match. Server: "client" Client: "server"'
          ) ||
          line.includes(
            'Prop `className` did not match. Server: "server" Client: "client"'
          )
      )
    ).toBe(true);
    expect(
      errors.some((line) =>
        line.includes(
          'Expected server HTML to contain a matching <strong> in <div>.'
        )
      )
    ).toBe(true);
    container.remove();
  });

  it('reports extra server elements in matching parents', async () => {
    const errors: string[] = [];
    vi.spyOn(console, 'error').mockImplementation((...args) => {
      errors.push(args.map(String).join(' '));
    });
    const container = document.createElement('div');
    container.innerHTML =
      '<div class="parent"><span>x</span><p>extra</p></div>';
    document.body.appendChild(container);
    hydrate(
      container,
      React.createElement(
        'div',
        { className: 'parent' },
        React.createElement('span', null, 'x')
      )
    );
    await act(async () => {});
    expect(
      errors.some((line) =>
        line.includes('Did not expect server HTML to contain a <p> in <div>.')
      )
    ).toBe(true);
    container.remove();
  });

  it('aligns extra and missing children without cascading index mismatches', async () => {
    const insertedErrors: string[] = [];
    const spy = vi.spyOn(console, 'error').mockImplementation((...args) => {
      insertedErrors.push(args.map(String).join(' '));
    });
    const insertedContainer = document.createElement('div');
    insertedContainer.innerHTML = '<div class="parent"><span>keep</span></div>';
    document.body.appendChild(insertedContainer);
    hydrate(
      insertedContainer,
      React.createElement(
        'div',
        { className: 'parent' },
        React.createElement('p', null, 'new'),
        React.createElement('span', null, 'keep')
      )
    );
    await act(async () => {});
    const insertedMessage = insertedErrors.join('\n');
    expect(insertedMessage).toContain(
      'Expected server HTML to contain a matching <p> in <div>.'
    );
    expect(insertedMessage).not.toContain('Text content did not match.');
    expect(insertedMessage).not.toContain(
      'Did not expect server HTML to contain a <span> in <div>.'
    );
    spy.mockRestore();
    insertedContainer.remove();

    const removedErrors: string[] = [];
    spy.mockRestore();
    vi.spyOn(console, 'error').mockImplementation((...args) => {
      removedErrors.push(args.map(String).join(' '));
    });
    const removedContainer = document.createElement('div');
    removedContainer.innerHTML =
      '<div class="parent"><p>old</p><span>keep</span></div>';
    document.body.appendChild(removedContainer);
    hydrate(
      removedContainer,
      React.createElement(
        'div',
        { className: 'parent' },
        React.createElement('span', null, 'keep')
      )
    );
    await act(async () => {});
    const removedMessage = removedErrors.join('\n');
    expect(removedMessage).toContain(
      'Did not expect server HTML to contain a <p> in <div>.'
    );
    expect(removedMessage).not.toContain(
      'Expected server HTML to contain a matching <span> in <div>.'
    );
    expect(removedMessage).not.toContain('Text content did not match.');
    removedContainer.remove();
  });

  it('reports extra server nodes inside document roots', async () => {
    const errors: string[] = [];
    vi.spyOn(console, 'error').mockImplementation((...args) => {
      errors.push(args.map(String).join(' '));
    });
    const doc = document.implementation.createHTMLDocument('');
    doc.open();
    doc.write(
      '<!doctype html><html><head><meta charset="utf-8"></head><body><div>ok</div></body></html>'
    );
    doc.close();
    const root = hydrateRoot(
      doc,
      React.createElement(
        'html',
        null,
        React.createElement('head', null),
        React.createElement(
          'body',
          null,
          React.createElement('div', null, 'ok')
        )
      )
    );
    roots.push(root);
    await act(async () => {});
    expect(
      errors.some((line) =>
        line.includes(
          'Did not expect server HTML to contain a <meta> in <head>.'
        )
      )
    ).toBe(true);
  });
});
