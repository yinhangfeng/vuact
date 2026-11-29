import { describe, it, expect } from 'vitest';
import { createVNode, render } from 'vue';
import React, { reactToVue, vueToReact } from 'vuact';

describe('reactToVue', () => {
  it('class component to vue', () => {
    class ReactTestComponent extends React.Component {
      render(): any {
        return <div>test</div>;
      }
    }
    const VReactTestComponent = reactToVue(ReactTestComponent as any);
    const container = document.createElement('div');
    const vnode = createVNode(VReactTestComponent, {});
    render(vnode, container);
    expect(container.innerHTML).toBe('<div>test</div>');
    expect(vnode.component?.exposed?.instance).toBeInstanceOf(
      ReactTestComponent
    );
  });

  it('function component to vue', () => {
    const ReactTestComponent = React.forwardRef<any, {}>((props, ref): any => {
      React.useImperativeHandle(
        ref,
        () => ({
          xxx: 1,
        }),
        []
      );
      return <div>test</div>;
    });
    const VReactTestComponent = reactToVue(ReactTestComponent as any);
    const container = document.createElement('div');
    const vnode = createVNode(VReactTestComponent, {});
    render(vnode, container);
    expect(container.innerHTML).toBe('<div>test</div>');
    expect(vnode.component!.exposed!.instance.xxx).toBe(1);
  });

  it('supports vue prop to react prop mapping', () => {
    function ReactLabel(props: { label: string }): any {
      return <span>{props.label}</span>;
    }

    const VReactLabel = reactToVue(ReactLabel as any, {
      vuePropsTransformConfig: {
        text: 'label',
      },
    });
    const container = document.createElement('div');

    render(createVNode(VReactLabel, { text: 'hello' }), container);

    expect(container.innerHTML).toBe('<span>hello</span>');
  });

  it('supports v-model mapping through vuePropsTransformConfig', () => {
    function ReactInput(props: {
      value: string;
      onChange?: (value: string) => void;
    }): any {
      return (
        <button onClick={() => props.onChange?.('next')}>{props.value}</button>
      );
    }

    const VReactInput = reactToVue(ReactInput as any, {
      vuePropsTransformConfig: {
        modelValue: 'value',
        'onUpdate:modelValue': 'onChange',
      },
    });
    const container = document.createElement('div');
    let updatedValue: string | undefined;

    render(
      createVNode(VReactInput, {
        modelValue: 'initial',
        'onUpdate:modelValue': (value: string) => {
          updatedValue = value;
        },
      }),
      container
    );

    expect(container.innerHTML).toBe('<button>initial</button>');
    container.querySelector('button')!.click();
    expect(updatedValue).toBe('next');
  });

  it('supports transform for vue prop values', () => {
    function ReactToggle(props: { open: boolean }): any {
      return <button>{String(props.open)}</button>;
    }

    const VReactToggle = reactToVue(ReactToggle as any, {
      vuePropsTransformConfig: {
        visible: {
          prop: 'open',
          transform: (value: string) => value === 'yes',
        },
      },
    });
    const container = document.createElement('div');

    render(createVNode(VReactToggle, { visible: 'yes' }), container);

    expect(container.innerHTML).toBe('<button>true</button>');
  });

  it('supports unwrapping a single transformed slot child', () => {
    function ReactSingleChild(props: { children?: any }): any {
      return React.cloneElement(React.Children.only(props.children), {
        className: 'single-child',
      });
    }

    const VReactSingleChild = reactToVue(ReactSingleChild as any, {
      slotsTransformConfig: {
        default: {
          transformVNode: true,
          unwrapSingle: true,
        },
      },
    });
    const container = document.createElement('div');

    render(
      createVNode(
        VReactSingleChild,
        {},
        {
          default: () => [createVNode('button', {}, 'Trigger')],
        }
      ),
      container
    );

    const button = container.querySelector('button.single-child');
    expect(button?.textContent).toBe('Trigger');
  });

  it('preserves slots when transformed r2v children become React elements', () => {
    function ReactParent(props: { children?: any }): any {
      const child = React.Children.toArray(props.children)[0] as any;

      return <div>{child?.props?.children}</div>;
    }

    function ReactChild(): any {
      return null;
    }

    const VReactParent = reactToVue(ReactParent as any, {
      slotsTransformConfig: {
        default: {
          transformVNode: true,
        },
      },
    });
    const VReactChild = reactToVue(ReactChild as any, {
      slotsTransformConfig: {
        default: {
          transformVNode: true,
        },
      },
    });
    const container = document.createElement('div');

    render(
      createVNode(
        VReactParent,
        {},
        {
          default: () => [
            createVNode(
              VReactChild,
              {},
              {
                default: () =>
                  createVNode(
                    'span',
                    { class: 'nested-native' },
                    'Nested child'
                  ),
              }
            ),
          ],
        }
      ),
      container
    );

    expect(container.querySelector('.nested-native')?.textContent).toBe(
      'Nested child'
    );
  });

  it('supports rendering Vue components from React through vueToReact', () => {
    const VueLabel = {
      props: ['label'],
      setup(props: { label: string }) {
        return () => createVNode('strong', { class: 'vue-label' }, props.label);
      },
    };
    const ReactVueLabel = vueToReact(VueLabel as any);

    function ReactParent(): any {
      return React.createElement(ReactVueLabel as any, { label: 'from vue' });
    }

    const VReactParent = reactToVue(ReactParent as any);
    const container = document.createElement('div');

    render(createVNode(VReactParent), container);

    expect(ReactVueLabel._$origin_vue_component).toBe(VueLabel);
    expect((VueLabel as any)._$react_component).toBe(ReactVueLabel);
    expect(container.innerHTML).toBe(
      '<strong class="vue-label">from vue</strong>'
    );
  });
});
