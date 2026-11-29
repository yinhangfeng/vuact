import { mount } from '@vue/test-utils';
import { defineComponent, h, ref } from 'vue';
import { describe, expect, it, vi } from 'vitest';
import React, { reactToVue } from 'vuact';
import type RealReact from 'react';

describe('reactToVue Vue consumer conventions', () => {
  it('passes Vue props and fallthrough attrs and reacts to parent updates', async () => {
    function ReactCard(props: {
      label: string;
      className?: string;
      style?: Record<string, string>;
      'data-state'?: string;
    }): any {
      return React.createElement(
        'article',
        {
          className: props.className,
          style: props.style,
          'data-state': props['data-state'],
        },
        props.label
      );
    }

    const VueReactCard = reactToVue(ReactCard);
    const wrapper = mount(VueReactCard, {
      props: {
        label: 'before',
        class: 'vue-card',
        style: { color: 'red' },
        'data-state': 'ready',
      },
    });

    expect(wrapper.get('article').text()).toBe('before');
    expect(wrapper.get('article').classes()).toContain('vue-card');
    expect(wrapper.get('article').attributes('style')).toContain('color: red');
    expect(wrapper.get('article').attributes('data-state')).toBe('ready');

    await wrapper.setProps({ label: 'after' });

    expect(wrapper.get('article').text()).toBe('after');
  });

  it('renders default and declared scoped slots through the Vue slots API', () => {
    function ReactPanel(props: {
      children?: RealReact.ReactNode;
      renderTitle?: (label: string, count: number) => RealReact.ReactNode;
    }): any {
      return (
        <section>
          <header>{props.renderTitle?.('heading', 2)}</header>
          <main>{props.children}</main>
        </section>
      );
    }

    const VueReactPanel = reactToVue(ReactPanel, {
      vueInterop: {
        slots: {
          title: {
            target: 'renderTitle',
            scope: ['label', 'count'],
            callback: { returns: 'vue-node' },
          },
        },
      },
    });
    const wrapper = mount(VueReactPanel, {
      slots: {
        default: () => h('p', { class: 'body' }, 'body content'),
        title: ({ label, count }) =>
          h('h2', { class: 'title' }, `${label}:${count}`),
      },
    });

    expect(wrapper.get('main .body').text()).toBe('body content');
    expect(wrapper.get('header .title').text()).toBe('heading:2');
  });

  it('uses Vue event and v-model conventions through prop mappings', async () => {
    function ReactControlled(props: {
      value: string;
      onChange?: (value: string) => void;
      onConfirm?: (value: string) => void;
    }): any {
      return (
        <div>
          <output data-testid="controlled-value">{props.value}</output>
          <button data-testid="change" onClick={() => props.onChange?.('next')}>
            change
          </button>
          <button
            data-testid="confirm"
            onClick={() => props.onConfirm?.(props.value)}
          >
            confirm
          </button>
        </div>
      );
    }

    const VueReactControlled = reactToVue(ReactControlled, {
      vuePropsTransformConfig: {
        modelValue: 'value',
        'onUpdate:modelValue': 'onChange',
        onConfirm: 'onConfirm',
      },
    });
    const onConfirm = vi.fn();
    const VueHost = defineComponent({
      setup() {
        const modelValue = ref('initial');
        return () =>
          h(VueReactControlled, {
            modelValue: modelValue.value,
            'onUpdate:modelValue': (value: string) => {
              modelValue.value = value;
            },
            onConfirm,
          });
      },
    });
    const wrapper = mount(VueHost);

    expect(wrapper.get('[data-testid="controlled-value"]').text()).toBe(
      'initial'
    );

    await wrapper.get('[data-testid="change"]').trigger('click');

    expect(wrapper.get('[data-testid="controlled-value"]').text()).toBe(
      'next'
    );

    await wrapper.get('[data-testid="confirm"]').trigger('click');

    expect(onConfirm).toHaveBeenCalledOnce();
    expect(onConfirm).toHaveBeenCalledWith('next');
  });

  it('exposes a React class instance through a Vue component ref', () => {
    class ReactClass extends React.Component<{ label: string }> {
      readLabel() {
        return this.props.label;
      }

      render(): any {
        return <div>{this.props.label}</div>;
      }
    }

    const VueReactClass = reactToVue(ReactClass);
    const wrapper = mount(VueReactClass, {
      props: { label: 'class value' },
    });

    expect((wrapper.vm as any).instance.readLabel()).toBe('class value');
  });

  it('exposes a React forwardRef handle through a Vue component ref', () => {
    const ReactForwardRef = React.forwardRef<
      { readLabel(): string },
      { label: string }
    >((props, forwardedRef): any => {
      React.useImperativeHandle(
        forwardedRef,
        () => ({
          readLabel: () => props.label,
        }),
        [props.label]
      );
      return <div>{props.label}</div>;
    });

    const VueReactForwardRef = reactToVue(ReactForwardRef);
    const wrapper = mount(VueReactForwardRef, {
      props: { label: 'forward value' },
    });

    expect((wrapper.vm as any).instance.readLabel()).toBe('forward value');
  });

  it('runs React effect cleanup when the Vue wrapper unmounts', () => {
    const events: string[] = [];

    function ReactLifecycleProbe(): any {
      React.useLayoutEffect(() => {
        events.push('mounted');
        return () => {
          events.push('unmounted');
        };
      }, []);
      return <div>probe</div>;
    }

    const wrapper = mount(reactToVue(ReactLifecycleProbe));

    expect(events).toEqual(['mounted']);

    wrapper.unmount();

    expect(events).toEqual(['mounted', 'unmounted']);
  });
});
