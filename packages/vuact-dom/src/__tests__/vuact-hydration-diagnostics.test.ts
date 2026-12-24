import { afterAll, afterEach, describe, expect, it, vi } from 'vitest';
import React, { act } from 'vuact';
import { createRoot, hydrateRoot } from '../root';

// Diagnostics default to `NODE_ENV === 'development'`; this file asserts on
// their output, so it opts in explicitly (the rest of the suite runs the real
// production default, i.e. diagnostics off).
const runtimeEnv = ((globalThis as any).process?.env ?? {}) as Record<
  string,
  string | undefined
>;
const previousOptIn = runtimeEnv.VUACT_HYDRATION_DIAGNOSTICS;
runtimeEnv.VUACT_HYDRATION_DIAGNOSTICS = '1';
afterAll(() => {
  if (previousOptIn === undefined) {
    delete runtimeEnv.VUACT_HYDRATION_DIAGNOSTICS;
  } else {
    runtimeEnv.VUACT_HYDRATION_DIAGNOSTICS = previousOptIn;
  }
});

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
    expect(errors).toEqual([]);
    expect(recoverable).toHaveLength(1);
    expect(recoverable[0].error).toBeInstanceOf(Error);
    expect(recoverable[0].error.message).toContain(
      "Hydration failed because the server rendered text didn't match the client."
    );
    expect(recoverable[0].error.message).toContain(
      'Text content did not match. Server: "server" Client: "client"'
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
      hydrate(container, React.createElement(Mismatch, { isClient: true }));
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
      container.remove();

      let recoverableStack = '';
      const containerWithCallback = document.createElement('div');
      containerWithCallback.innerHTML =
        '<div class="parent"><main class="child">server</main></div>';
      document.body.appendChild(containerWithCallback);
      hydrate(
        containerWithCallback,
        React.createElement(Mismatch, { isClient: true }),
        {
          onRecoverableError(_error: any, info: any) {
            recoverableStack = info.componentStack;
          },
        }
      );
      await act(async () => {});
      expect(recoverableStack).toBe(
        '\n    in main (at **)\n    in Mismatch (at **)'
      );
      containerWithCallback.remove();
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
    expect(consolidated).toMatch(/^\+\s+client$/m);
    expect(consolidated).toMatch(/^-\s+server$/m);
    expect(consolidated).toContain('  <div className="parent">');
    expect(consolidated).toContain('    <main className="child">');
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
    expect(consolidated).toMatch(/^\+\s+__html: "<span>client<\/span>"$/m);
    expect(consolidated).toMatch(/^-\s+__html: "<span>server<\/span>"$/m);
    expect(consolidated).toContain('dangerouslySetInnerHTML={{');
    container.remove();
  });

  it('formats component and prop trees in the React 19 hydration diff style', async () => {
    const errors: string[] = [];
    vi.spyOn(console, 'error').mockImplementation((...args) => {
      errors.push(args.map(String).join(' '));
    });
    function Mismatch({ isClient }: any) {
      return React.createElement(
        'div',
        { className: 'parent' },
        React.createElement(
          'main',
          {
            className: 'child',
            dir: isClient ? 'ltr' : 'rtl',
            style: { opacity: isClient ? 1 : 0 },
          },
          isClient ? 'client' : 'server'
        )
      );
    }
    const container = document.createElement('div');
    container.innerHTML =
      '<div class="parent"><main class="child" dir="rtl" style="opacity:0">server</main></div>';
    document.body.appendChild(container);
    hydrate(container, React.createElement(Mismatch, { isClient: true }));
    await act(async () => {});
    const consolidated = errors.find((line) =>
      line.includes(
        "Hydration failed because the server rendered text didn't match the client."
      )
    ) as string;
    const lines = consolidated.split('\n');
    expect(lines).toContain('  <Mismatch isClient={true}>');
    expect(lines).toContain('    <div className="parent">');
    expect(lines).toContain('      <main');
    expect(lines).toContain('        className="child"');
    expect(lines).toContain('+       dir="ltr"');
    expect(lines).toContain('-       dir="rtl"');
    expect(lines).toContain('+       style={{opacity:1}}');
    expect(lines).toContain('-       style={{opacity:"0"}}');
    expect(lines).toContain('+       client');
    expect(lines).toContain('-       server');
    expect(lines).toContain('      >');
    container.remove();
  });

  it('collapses matched sibling context and elides trailing client siblings in diff trees', async () => {
    const errors: string[] = [];
    vi.spyOn(console, 'error').mockImplementation((...args) => {
      errors.push(args.map(String).join(' '));
    });
    function Extra({ isClient }: any) {
      return React.createElement(
        'div',
        { className: 'parent' },
        React.createElement('header'),
        isClient && React.createElement('main', { className: 'only' }),
        React.createElement('aside')
      );
    }
    const container = document.createElement('div');
    container.innerHTML =
      '<div class="parent"><header></header><aside></aside></div>';
    document.body.appendChild(container);
    hydrate(container, React.createElement(Extra, { isClient: true }));
    await act(async () => {});
    const consolidated = errors.find((line) =>
      line.includes(
        "Hydration failed because the server rendered HTML didn't match the client."
      )
    ) as string;
    const lines = consolidated.split('\n');
    expect(lines).toContain('  <Extra isClient={true}>');
    expect(lines).toContain('      <header>');
    expect(lines).toContain('+     <main className="only">');
    expect(lines).toContain('      ...');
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

  it('strips suppressHydrationWarning and suppressContentEditableWarning from DOM props', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const clientRoot = createRoot(container);
    roots.push(clientRoot);
    clientRoot.render(
      React.createElement(
        'div',
        {
          suppressHydrationWarning: true,
          suppressContentEditableWarning: true,
        },
        'x'
      )
    );
    await act(async () => {});
    const div = container.firstElementChild as HTMLElement;
    expect(div.hasAttribute('suppressHydrationWarning')).toBe(false);
    expect(div.hasAttribute('suppresshydrationwarning')).toBe(false);
    expect(div.hasAttribute('suppressContentEditableWarning')).toBe(false);
    expect(div.hasAttribute('suppresscontenteditablewarning')).toBe(false);
    container.remove();
  });

  it('suppresses attribute and direct text mismatch diagnostics with suppressHydrationWarning', async () => {
    const errors: string[] = [];
    vi.spyOn(console, 'error').mockImplementation((...args) => {
      errors.push(args.map(String).join(' '));
    });
    const recoverable: unknown[] = [];
    const container = document.createElement('div');
    container.innerHTML = '<div class="server" data-x="server">server</div>';
    document.body.appendChild(container);
    hydrate(
      container,
      React.createElement(
        'div',
        {
          className: 'client',
          'data-x': 'client',
          suppressHydrationWarning: true,
        } as any,
        'client'
      ),
      {
        onRecoverableError(error: unknown) {
          recoverable.push(error);
        },
      }
    );
    await act(async () => {});
    expect(errors).toEqual([]);
    expect(recoverable).toEqual([]);
    container.remove();
  });

  it('suppresses a client-only single text child with suppressHydrationWarning', async () => {
    const errors: string[] = [];
    vi.spyOn(console, 'error').mockImplementation((...args) => {
      errors.push(args.map(String).join(' '));
    });
    const recoverable: unknown[] = [];
    const container = document.createElement('div');
    container.innerHTML = '<div></div>';
    document.body.appendChild(container);
    hydrate(
      container,
      React.createElement('div', { suppressHydrationWarning: true }, 'only'),
      {
        onRecoverableError(error: unknown) {
          recoverable.push(error);
        },
      }
    );
    await act(async () => {});
    expect(errors).toEqual([]);
    expect(recoverable).toEqual([]);
    container.remove();
  });

  it('keeps structural, server-only text and descendant attribute mismatches under suppressHydrationWarning', async () => {
    const errors: string[] = [];
    vi.spyOn(console, 'error').mockImplementation((...args) => {
      errors.push(args.map(String).join(' '));
    });
    const recoverable: unknown[] = [];
    const container = document.createElement('div');
    container.innerHTML =
      '<div class="server"><span data-x="server">server</span></div>';
    document.body.appendChild(container);
    hydrate(
      container,
      React.createElement(
        'div',
        { className: 'client', suppressHydrationWarning: true },
        React.createElement('span', { 'data-x': 'client' } as any, 'client')
      ),
      {
        onRecoverableError(error: unknown) {
          recoverable.push(error);
        },
      }
    );
    await act(async () => {});
    expect(recoverable).toHaveLength(1);
    const message = (recoverable[0] as Error).message;
    expect(message).toContain('Prop `data-x` did not match');
    expect(message).not.toContain('Prop `className` did not match');
    expect(errors).toEqual([]);
    container.remove();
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
