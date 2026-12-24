import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type RealReact from 'react';
import React, {
  cache,
  cacheSignal,
  useActionState,
  useEffectEvent,
} from 'vuact';
import { render, unmountComponentAtNode } from '../render';
import { createRoot } from '../root';
import ReactDOM, { useFormState } from '../index';

describe('React 19 public api additions', () => {
  it('exposes client cache wrappers, cacheSignal, and addTransitionType', () => {
    const fn = vi.fn((left: number, right: number) => left + right);
    const cached = cache(fn);
    expect(cached).not.toBe(fn);
    expect(cached(1, 2)).toBe(3);
    expect(fn).toHaveBeenCalledWith(1, 2);
    const signal = cacheSignal();
    expect(signal).toBeInstanceOf(AbortSignal);
    expect(signal.aborted).toBe(false);
    expect(() => {
      React.startTransition(() => React.addTransitionType('navigation'));
    }).not.toThrow();
    expect(() => React.addTransitionType('standalone')).not.toThrow();
  });

  it('aliases react-dom useFormState to useActionState', () => {
    expect(useFormState).toBe(useActionState);
  });

  it('supports React 19 Context.Provider identity and Context value syntax', () => {
    const Theme = React.createContext('light');
    expect(Theme.Provider).toBe(Theme);

    function Reader() {
      const value = React.useContext(Theme);
      return React.createElement(
        'span',
        { id: 'value' },
        value === undefined ? 'undefined' : value
      );
    }

    const container = document.createElement('div');
    render(
      React.createElement(
        Theme as any,
        { value: 'dark' },
        React.createElement(Reader)
      ),
      container
    );
    expect(container.textContent).toBe('dark');

    render(
      React.createElement(
        Theme as any,
        { value: undefined },
        React.createElement(Reader)
      ),
      container
    );
    expect(container.textContent).toBe('undefined');

    render(
      React.createElement(
        Theme.Consumer as any,
        null,
        ((value: string) => value) as any
      ),
      container
    );
    expect(container.textContent).toBe('light');
    unmountComponentAtNode(container);
  });

  it('passes ref as a normal prop to function components', () => {
    const buttonRef = React.createRef<HTMLButtonElement>();
    let observedRef: unknown;

    function Button(props: { ref?: RealReact.Ref<HTMLButtonElement> }) {
      observedRef = props.ref;
      return React.createElement('button', null, 'Button');
    }

    const container = document.createElement('div');
    render(React.createElement(Button, { ref: buttonRef }), container);
    expect(observedRef).toBe(buttonRef);
    unmountComponentAtNode(container);
  });

  it('throws when an effect event is called during render', () => {
    let caught: unknown;

    function Counter() {
      const onEvent = useEffectEvent(() => 1);
      try {
        onEvent();
      } catch (error) {
        caught = error;
      }
      return null;
    }

    const container = document.createElement('div');
    render(React.createElement(Counter), container);
    expect(caught).toBeInstanceOf(Error);
    expect((caught as Error).message).toBe(
      "A function wrapped in useEffectEvent can't be called during rendering."
    );
    unmountComponentAtNode(container);
  });
});

describe('React 19 captureOwnerStack', () => {
  const originalDev = (globalThis as any).__DEV__;

  beforeEach(() => {
    (globalThis as any).__DEV__ = true;
  });

  afterEach(() => {
    (globalThis as any).__DEV__ = originalDev;
  });

  it('returns null outside render', () => {
    expect(React.captureOwnerStack()).toBeNull();
  });

  it('captures the React component owner chain during render', async () => {
    let stack: string | null = null;

    function Foo() {
      return React.createElement(Bar);
    }
    function Bar() {
      return React.createElement('div', null, React.createElement(Baz));
    }
    function Baz() {
      stack = React.captureOwnerStack();
      return React.createElement('span', null, 'hi');
    }

    const container = document.createElement('div');
    render(React.createElement(Foo), container);

    expect(stack).toBe('\n    in Bar (at **)\n    in Foo (at **)');
    expect(container.textContent).toBe('hi');
    unmountComponentAtNode(container);
  });

  it('returns null in production', () => {
    (globalThis as any).__DEV__ = false;
    let stack: string | null | undefined;
    function App() {
      stack = React.captureOwnerStack();
      return null;
    }
    const container = document.createElement('div');
    render(
      React.createElement(React.Fragment, null, React.createElement(App)),
      container
    );
    expect(stack).toBeNull();
    unmountComponentAtNode(container);
  });
});

describe('React 19 public export shape', () => {
  it('exposes React 19 symbols, compiler runtime and internals aliases', () => {
    const R = React as any;
    expect(R.Activity).toBe(Symbol.for('react.activity'));
    expect(R.ViewTransition).toBe(Symbol.for('react.view_transition'));
    expect(R.unstable_SuspenseList).toBe(Symbol.for('react.suspense_list'));
    expect(R.unstable_LegacyHidden).toBe(Symbol.for('react.legacy_hidden'));
    expect(R.unstable_Scope).toBe(Symbol.for('react.scope'));
    expect(R.unstable_TracingMarker).toBe(Symbol.for('react.tracing_marker'));
    expect(R.optimisticKey).toBe(Symbol.for('react.optimistic_key'));
    expect(R.__COMPILER_RUNTIME.c).toBeTypeOf('function');
    expect(
      R.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE
    ).toBe(R.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED);
    expect(() => R.unstable_startGestureTransition()).toThrow(
      'startGestureTransition should not be exported when the enableGestureTransition flag is off.'
    );
    expect(
      (ReactDOM as any)
        .__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE
    ).toBe(
      (ReactDOM as any).__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED
    );
  });
});

describe('React 19 useId', () => {
  it('uses React 19 client id format with identifierPrefix and unique suffixes', async () => {
    function Ids() {
      const first = React.useId();
      const second = React.useId();
      return React.createElement('div', { id: first, 'data-second': second });
    }

    const container = document.createElement('div');
    const root = createRoot(container, { identifierPrefix: 'custom-prefix-' });
    root.render(React.createElement(Ids));
    await Promise.resolve();
    await React.act(async () => {});
    await new Promise((resolve) => setTimeout(resolve, 0));
    const element = container.querySelector('div')!;
    expect(element.id).toMatch(/^_custom-prefix-r_[0-9a-z]+_$/);
    expect(element.getAttribute('data-second')).toMatch(
      /^_custom-prefix-r_[0-9a-z]+_$/
    );
    expect(element.getAttribute('data-second')).not.toBe(element.id);
    root.unmount();
  });
});
