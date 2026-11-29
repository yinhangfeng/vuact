import { beforeEach, describe, expect, it, vi } from 'vitest';
import React, { Component, Suspense, use, useOptimistic, useState } from 'react';
// @ts-ignore Vitest resolves this package through the repository alias.
import ReactNoop from 'react-noop-renderer';
// @ts-ignore The scheduler package does not publish TypeScript declarations.
import Scheduler from 'scheduler';

function createTextResource() {
  const resolved = new Set<string>();
  const pings = new Map<string, Array<() => void>>();

  return {
    read(text: string) {
      if (!resolved.has(text)) {
        Scheduler.log(`Suspend! [${text}]`);
        throw {
          then(resolve: () => void) {
            const callbacks = pings.get(text) ?? [];
            callbacks.push(resolve);
            pings.set(text, callbacks);
          },
        };
      }
      Scheduler.log(text);
      return text;
    },
    resolve(text: string) {
      resolved.add(text);
      for (const ping of pings.get(text) ?? []) {
        ping();
      }
      pings.delete(text);
    },
  };
}

describe('Suspense transition retries', () => {
  beforeEach(() => {
    ReactNoop._reset();
    Scheduler.unstable_clearYields();
  });

  it('commits an optimistic update before attempting a deferred root update', async () => {
    const resource = createTextResource();
    resource.resolve('A');

    let setPending!: (value: boolean) => void;
    function App({ text }: { text: string }) {
      const [pending, setOptimisticPending] = useOptimistic(false);
      setPending = setOptimisticPending;
      Scheduler.log(`Pending: ${pending}`);
      resource.read(text);
      return React.createElement(React.Fragment, null, `Pending: ${pending}`, text);
    }

    const root = ReactNoop.createRoot('optimistic-transition');
    await React.act(() => root.render(React.createElement(App, { text: 'A' })));
    expect(Scheduler.unstable_clearYields()).toEqual(['Pending: false', 'A']);

    await React.act(() => {
      React.startTransition(() => {
        setPending(true);
        root.render(React.createElement(App, { text: 'B' }));
      });
    });

    expect(Scheduler.unstable_clearYields()).toEqual([
      'Pending: true',
      'A',
      'Pending: false',
      'Suspend! [B]',
    ]);
  });

  it('replays the nearest Suspense subtree when a descendant resolves', async () => {
    const resource = createTextResource();

    function Child() {
      return resource.read('B');
    }

    function Parent() {
      Scheduler.log('Parent');
      return React.createElement(Child);
    }

    const root = ReactNoop.createRoot('suspense-retry');
    await React.act(() =>
      root.render(
        React.createElement(
          Suspense,
          { fallback: 'Loading' },
          React.createElement(Parent)
        )
      )
    );
    expect(Scheduler.unstable_clearYields()).toEqual([
      'Parent',
      'Suspend! [B]',
    ]);

    await React.act(() => resource.resolve('B'));

    expect(Scheduler.unstable_clearYields()).toEqual(['Parent', 'B']);
  });

  it('applies an optimistic update outside a transition before reverting it', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});

    try {
      let setLoading!: (value: string) => void;
      let setText!: (value: string) => void;
      function App() {
        const [text, updateText] = useState('A');
        const [loading, updateLoading] = useOptimistic('');
        setLoading = updateLoading;
        setText = updateText;
        Scheduler.log(`${loading}:${text}`);
        return null;
      }

      const root = ReactNoop.createRoot('optimistic-outside-transition');
      await React.act(() => root.render(React.createElement(App)));
      expect(Scheduler.unstable_clearYields()).toEqual([':A']);

      await React.act(() => {
        setLoading('Loading');
        React.startTransition(() => setText('B'));
      });

      expect(Scheduler.unstable_clearYields()).toEqual(['Loading:A', ':B']);
      expect(error).toHaveBeenCalledOnce();
    } finally {
      error.mockRestore();
    }
  });

  it('does not expose a class state update before an async transition finishes', async () => {
    let setText!: (text: string) => void;
    class Child extends React.Component {
      state = { text: 'A' };

      render() {
        setText = (text) => this.setState({ text });
        Scheduler.log(this.state.text);
        return this.state.text;
      }
    }

    function App({ version }: { version: number }) {
      return React.createElement(React.Fragment, null, version && null, React.createElement(Child));
    }

    let finishAction!: () => void;
    const action = new Promise<void>((resolve) => {
      finishAction = resolve;
    });
    const root = ReactNoop.createRoot('class-transition-state');

    await React.act(() => root.render(React.createElement(App, { version: 0 })));
    expect(Scheduler.unstable_clearYields()).toEqual(['A']);

    await React.act(() => {
      React.startTransition(
        (async () => {
          React.startTransition(() => setText('B'));
          await action;
          React.startTransition(() => setText('C'));
        }) as unknown as React.TransitionFunction
      );
    });
    expect(Scheduler.unstable_clearYields()).toEqual([]);

    await React.act(() => root.render(React.createElement(App, { version: 1 })));
    expect(Scheduler.unstable_clearYields()).toEqual(['A']);

    await React.act(() => finishAction());
    expect(Scheduler.unstable_clearYields()).toEqual(['C']);
  });

  it('lets Suspense handle a thenable before an error boundary handles its rejection', async () => {
    let reject!: (error: Error) => void;
    const promise = new Promise<string>((_resolve, rejectPromise) => {
      reject = rejectPromise;
    });

    class Boundary extends Component<React.PropsWithChildren, { error?: Error }> {
      state: { error?: Error } = {};

      static getDerivedStateFromError(error: Error) {
        return { error };
      }

      render() {
        return this.state.error?.message ?? this.props.children;
      }
    }

    function Child() {
      return use(promise);
    }

    const root = ReactNoop.createRoot('rejected-use-promise');
    await React.act(() =>
      root.render(
        React.createElement(Boundary, null, React.createElement(Child))
      )
    );

    await React.act(() => reject(new Error('Oops!')));

    (expect(root) as any).toMatchRenderedOutput('Oops!');
  });
});
