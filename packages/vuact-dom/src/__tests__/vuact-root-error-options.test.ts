import { afterEach, describe, expect, it } from 'vitest';
import React, { act } from 'vuact';
import { createRoot, hydrateRoot } from '../root';

describe('React 19 root error callbacks', () => {
  const roots: Array<{ unmount(): void }> = [];

  afterEach(() => {
    for (const root of roots.splice(0)) {
      root.unmount();
    }
  });

  it('calls onCaughtError and passes componentStack/errorInfo to error boundaries', async () => {
    const caught: Array<{ error: any; info: any }> = [];
    let didCatchInfo: any;
    class Boundary extends React.Component<any, { error: any }> {
      state = { error: null };
      static getDerivedStateFromError(error: any) {
        return { error };
      }
      componentDidCatch(_error: any, info: any) {
        didCatchInfo = info;
      }
      render() {
        if (this.state.error) {
          return React.createElement('p', null, 'fallback');
        }
        return this.props.children;
      }
    }
    function Child(): never {
      throw new Error('boom');
    }
    function App(): any {
      return React.createElement(Boundary, null, React.createElement(Child));
    }

    const container = document.createElement('div');
    const root = createRoot(container, {
      onCaughtError(error, errorInfo) {
        caught.push({ error, info: errorInfo });
      },
    });
    roots.push(root);
    await act(() => root.render(React.createElement(App)));

    expect(container.innerHTML).toBe('<p>fallback</p>');
    expect(caught).toHaveLength(1);
    expect((caught[0].error as Error).message).toBe('boom');
    expect(caught[0].info.componentStack).toContain('in Child');
    expect(caught[0].info.componentStack).toContain('in App');
    expect(didCatchInfo.componentStack).toContain('in Child');
  });

  it('calls onUncaughtError for errors that escape all boundaries', async () => {
    const uncaught: Array<{ error: any; info: any }> = [];
    function Child(): never {
      throw new Error('uncaught');
    }
    function App(): any {
      return React.createElement(Child);
    }

    const container = document.createElement('div');
    const root = createRoot(container, {
      onUncaughtError(error, errorInfo) {
        uncaught.push({ error, info: errorInfo });
      },
    });
    roots.push(root);
    await act(() => root.render(React.createElement(App)));

    expect(uncaught).toHaveLength(1);
    expect((uncaught[0].error as Error).message).toBe('uncaught');
    expect(uncaught[0].info.componentStack).toContain('in Child');
    expect(uncaught[0].info.componentStack).toContain('in App');
  });

  it('forwards hydrateRoot options such as identifierPrefix and error callbacks', async () => {
    function Bad(): never {
      throw new Error('hydrate boom');
    }
    const container = document.createElement('div');
    const uncaught: any[] = [];
    const root = hydrateRoot(container, React.createElement('p', null, 'x'), {
      identifierPrefix: 'hyd',
      onUncaughtError(error, info) {
        uncaught.push({ error, info });
      },
    });
    roots.push(root);

    await act(() => root.render(React.createElement(Bad)));
    expect(uncaught).toHaveLength(1);
    expect((uncaught[0].error as Error).message).toBe('hydrate boom');
  });
});
