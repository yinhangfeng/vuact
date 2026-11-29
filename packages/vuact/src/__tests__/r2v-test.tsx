import { describe, it, expect } from 'vitest';
import { createVNode, render } from 'vue';
import React, { reactToVue } from 'vuact';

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
    function ReactToggle(props: {
      open: boolean;
    }): any {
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
});
