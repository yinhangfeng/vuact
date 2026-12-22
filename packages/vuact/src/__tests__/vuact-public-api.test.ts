import { describe, expect, it } from 'vitest';
import { createVNode, render } from 'vue';
import React, {
  Children,
  Component,
  Fragment,
  Suspense,
  cloneElement,
  createElement,
  forwardRef,
  isValidElement,
  lazy,
  memo,
  nextTick,
  reactToVue,
} from 'vuact';

describe('vuact public api', () => {
  it('keeps key outside props and exposes ref as a prop when creating and cloning elements', () => {
    const ref = { current: null };
    const element = createElement('button', {
      key: 1,
      ref,
      className: 'primary',
    });

    expect(isValidElement(element)).toBe(true);
    expect(element.key).toBe('1');
    expect(element.ref).toBe(ref);
    expect(element.props).toEqual({ className: 'primary', ref });

    const nextRef = { current: null };
    const cloned = cloneElement(
      element as any,
      {
        key: 'next',
        ref: nextRef,
        disabled: true,
      } as any
    );

    expect(cloned.key).toBe('next');
    expect(cloned.ref).toBe(nextRef);
    expect(cloned.props).toEqual({
      className: 'primary',
      disabled: true,
      ref: nextRef,
    });
  });

  it('normalizes Fragment children through Children helpers', () => {
    const first = createElement('span', { key: 'a' }, 'A');
    const second = createElement('span', { key: 'b' }, 'B');
    const fragment = createElement(Fragment, null, first, [second, null]);

    expect(fragment.type).toBe(Fragment);
    expect(Children.count(fragment.props.children)).toBe(3);
    expect(Children.toArray(fragment.props.children)).toHaveLength(2);
    expect(() => Children.only(fragment.props.children)).toThrow(
      'React.Children.only expected to receive a single React element child.'
    );
    expect(Children.only(first)).toBe(first);
  });

  it('keeps default export aligned with named element APIs', () => {
    expect(React.createElement).toBe(createElement);
    expect(React.cloneElement).toBe(cloneElement);
    expect(React.Children).toBe(Children);
    expect(React.Fragment).toBe(Fragment);
  });

  it('renders memo and forwardRef through the Vue runtime bridge', async () => {
    let renderCount = 0;
    const inputRef = { current: null as HTMLInputElement | null };
    const Field = memo(
      forwardRef<HTMLInputElement, { label: string }>((props, ref) => {
        renderCount++;
        return createElement('input', {
          ref,
          value: props.label,
          readOnly: true,
        });
      })
    );
    const VApp = reactToVue(function App(props: { label: string }) {
      return createElement(Field, {
        label: props.label,
        ref: inputRef,
      });
    });
    const container = document.createElement('div');

    render(createVNode(VApp, { label: 'first' }), container);
    await nextTick();

    render(createVNode(VApp, { label: 'first' }), container);
    await nextTick();

    expect(renderCount).toBe(1);
    expect(inputRef.current).toBeInstanceOf(HTMLInputElement);
    expect(inputRef.current!.value).toBe('first');
    expect((Field as any).$$typeof).toBe(React.memo(() => null).$$typeof);
    expect((Field as any).type.$$typeof).toBe(
      React.forwardRef(() => null).$$typeof
    );
  });

  it('resolves lazy components under Suspense and preserves lazy metadata', async () => {
    const LazyText = lazy(() =>
      Promise.resolve({
        default: function Text() {
          return createElement('span', null, 'loaded');
        },
      })
    );
    const VApp = reactToVue(function App() {
      return createElement(
        Suspense,
        {
          fallback: createElement('span', null, 'loading'),
        },
        createElement(LazyText)
      );
    });
    const container = document.createElement('div');

    render(createVNode(VApp), container);
    await Promise.resolve();
    await nextTick();

    expect((LazyText as any).$$typeof).toBe(
      React.lazy(() => Promise.resolve({ default: (() => null) as any }))
        .$$typeof
    );
    expect((LazyText as any)._$vue_component).toBe(LazyText);
    expect(container.innerHTML).toContain('<span>loaded</span>');
  });

  it('recovers render errors through class error boundaries', async () => {
    class Boundary extends Component<any, { error: Error | null }> {
      state: { error: Error | null } = { error: null };

      static getDerivedStateFromError(error: Error) {
        return { error };
      }

      render() {
        if (this.state.error) {
          return createElement('p', null, this.state.error.message);
        }
        return this.props.children;
      }
    }
    function Broken(): any {
      throw new Error('boom');
    }
    const VApp = reactToVue(function App() {
      return createElement(Boundary, null, createElement(Broken));
    });
    const container = document.createElement('div');

    render(createVNode(VApp), container);
    await nextTick();

    expect(container.innerHTML).toBe('<p>boom</p>');
  });
});
