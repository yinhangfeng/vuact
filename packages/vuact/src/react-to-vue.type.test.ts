/* eslint-disable */
import { h, type Ref, type VNodeChild } from 'vue';
import type RealReact from 'react';
import * as React from './react';
import { lazyReactToVue } from './lazy';
import { reactToVue } from './react-to-vue';
import { defineVueInteropComponent } from './vue-interop';
import type { VuactDefineComponent } from './types';

type PropsOf<T> = T extends { _$props_type?: infer Props }
  ? NonNullable<Props>
  : T extends VuactDefineComponent<infer Props extends Record<string, any>, any>
    ? Props
    : T extends new (...args: any[]) => { $props: infer Props }
      ? Props
      : never;

type ExposedOf<T> = T extends new (...args: any[]) => infer Instance
  ? Instance
  : never;

// React class component 类型测试
class ClassComponent1 extends React.Component<{
  string1: string;
  number1: number;
  optional1?: boolean;
}> {
  test() {}
  render() {
    return null;
  }
}

// React function component 类型测试
function FunctionComponent1(props: {
  string1: string;
  number1: number;
  optional1?: boolean;
}) {
  return null;
}

interface ForwardRefHandle {
  focus(): void;
}

const ForwardRefComponent = React.forwardRef<
  ForwardRefHandle,
  {
    string1: string;
    optional1?: boolean;
  }
>(() => null);

const MemoComponent = React.memo(FunctionComponent1);

const LazyComponent = React.lazy(async () => ({
  default: FunctionComponent1,
}));

const NamespaceComponent = {
  SubComponent: FunctionComponent1,
};

function ControlledComponent(props: {
  value: string;
  onChange?: (value: string) => void;
}) {
  return null;
}

function ReactNodePropComponent(props: {
  icon?: RealReact.ReactNode;
  children?: RealReact.ReactNode;
}) {
  return null;
}

function RequiredChildrenComponent(props: { children: RealReact.ReactNode }) {
  return null;
}

// 带有 renderXXX 方法的组件类型测试
class ComponentWithRenderProps extends React.Component<{
  string1: string;
  renderContent: (value: string) => RealReact.ReactNode;
  renderFooter?: () => RealReact.ReactNode;
}> {
  render() {
    return null;
  }
}

// 带有 ref 和 imperative handle 的组件类型测试
class ComponentWithRef extends React.Component<{
  string1: string;
}> {
  getValue() {
    return 'test';
  }
  render() {
    return null;
  }
}

// 类型测试
function typeTest() {
  // 测试 class component 转换
  const VClassComponent1 = reactToVue(ClassComponent1);
  type VClassComponent1Instance = InstanceType<typeof VClassComponent1>;

  // 验证 props 类型
  const classInstance = {} as VClassComponent1Instance;
  classInstance.$props.string1.toLowerCase();
  classInstance.$props.number1.toFixed();
  classInstance.$props.optional1?.valueOf();
  // @ts-expect-error
  classInstance.$props.notExist;
  const classProps: PropsOf<typeof VClassComponent1> = {
    string1: 'test',
    number1: 1,
  };
  classProps.string1.toLowerCase();

  // 验证 expose 类型
  const classRef: Ref<{
    instance: InstanceType<typeof ClassComponent1>;
  }> = {} as any;
  classRef.value.instance.test();
  // @ts-expect-error
  classRef.value.instance.notExist();
  const classExposed = {} as ExposedOf<typeof VClassComponent1>;
  classExposed.instance.test();

  // 测试 function component 转换
  const VFunctionComponent1 = reactToVue(FunctionComponent1);
  type VFunctionComponent1Instance = InstanceType<typeof VFunctionComponent1>;

  // 验证 props 类型
  const functionInstance = {} as VFunctionComponent1Instance;
  functionInstance.$props.string1.toLowerCase();
  functionInstance.$props.number1.toFixed();
  functionInstance.$props.optional1?.valueOf();
  // @ts-expect-error
  functionInstance.$props.notExist;
  const functionProps: PropsOf<typeof VFunctionComponent1> = {
    string1: 'test',
    number1: 1,
  };
  functionProps.string1.toLowerCase();

  // 测试 forwardRef 组件转换
  const VForwardRefComponent = reactToVue(ForwardRefComponent);
  const forwardRefProps: PropsOf<typeof VForwardRefComponent> = {
    string1: 'test',
  };
  forwardRefProps.string1.toLowerCase();
  // @ts-expect-error
  forwardRefProps.ref;
  const forwardRefExposed = {} as ExposedOf<typeof VForwardRefComponent>;
  forwardRefExposed.instance?.focus();
  // @ts-expect-error imperative methods are not flattened
  forwardRefExposed.focus();
  h(VForwardRefComponent, {
    string1: 'from-vue',
    ref: {} as Ref<InstanceType<typeof VForwardRefComponent> | null>,
  });

  // 测试 memo 组件转换
  const VMemoComponent = reactToVue(MemoComponent);
  const memoProps: PropsOf<typeof VMemoComponent> = {
    string1: 'test',
    number1: 1,
  };
  memoProps.number1.toFixed();

  // 测试 lazy 组件转换
  const VLazyComponent = reactToVue(LazyComponent);
  const lazyProps: PropsOf<typeof VLazyComponent> = {
    string1: 'test',
    number1: 1,
  };
  lazyProps.optional1?.valueOf();

  const VLazyReactToVueComponent = lazyReactToVue(async () => ({
    default: FunctionComponent1,
  }));
  const lazyReactToVueProps: PropsOf<typeof VLazyReactToVueComponent> = {
    string1: 'test',
    number1: 1,
  };
  lazyReactToVueProps.string1.toLowerCase();

  // 测试 namespace 子组件表达式转换
  const VNamespaceSubComponent = reactToVue(NamespaceComponent.SubComponent);
  const namespaceProps: PropsOf<typeof VNamespaceSubComponent> = {
    string1: 'test',
    number1: 1,
  };
  namespaceProps.optional1?.valueOf();

  // 测试 vuePropsTransformConfig 参与返回 props 类型
  const VControlledComponent = reactToVue(ControlledComponent, {
    vuePropsTransformConfig: {
      modelValue: 'value',
      'onUpdate:modelValue': 'onChange',
    },
  });
  const controlledProps: PropsOf<typeof VControlledComponent> = {
    modelValue: 'test',
    'onUpdate:modelValue': (value: string) => {
      value.toLowerCase();
    },
  };
  controlledProps.modelValue?.toLowerCase();
  h(VControlledComponent, {
    modelValue: 'from-vue',
    'onUpdate:modelValue': (value: string) => value.toLowerCase(),
  });

  // 测试 slotsTransformConfig 的 element prop 可接收 Vue 渲染节点
  const VReactNodePropComponent = reactToVue(ReactNodePropComponent, {
    slotsTransformConfig: {
      icon: {
        elementProp: true,
        transformVNode: true,
      },
    },
  });
  const reactNodePropProps: PropsOf<typeof VReactNodePropComponent> = {
    icon: {} as VNodeChild,
  };
  reactNodePropProps.icon;

  // 测试 React 必填 children 在 Vue props 侧转为可选 slot。
  const VRequiredChildrenComponent = reactToVue(RequiredChildrenComponent, {
    slotsTransformConfig: {
      default: {
        transformVNode: true,
      },
    },
  });
  const requiredChildrenProps: PropsOf<typeof VRequiredChildrenComponent> = {};
  requiredChildrenProps.children;

  // 未显式声明的 renderXXX 不再自动猜测为 slot。
  const VComponentWithRenderProps = reactToVue(ComponentWithRenderProps);
  type VComponentWithRenderPropsInstance = InstanceType<
    typeof VComponentWithRenderProps
  >;

  // 验证 props 和 slots 类型
  const renderPropsInstance = {} as VComponentWithRenderPropsInstance;
  renderPropsInstance.$props.string1.toLowerCase();

  // 验证未声明 slot 不会进入公开类型。
  const renderPropsSlots = renderPropsInstance.$slots;
  // @ts-expect-error renderContent requires an explicit slot hint
  renderPropsSlots.content?.('test');
  // @ts-expect-error renderFooter requires an explicit slot hint
  renderPropsSlots.footer?.();

  // 测试带有 ref 的组件
  const VComponentWithRef = reactToVue(ComponentWithRef);
  type VComponentWithRefInstance = InstanceType<typeof VComponentWithRef>;

  // 验证 ref 类型
  const refComponentRef: Ref<{
    instance: InstanceType<typeof ComponentWithRef>;
  }> = {} as any;
  refComponentRef.value.instance.getValue();
  // @ts-expect-error
  refComponentRef.value.instance.notExist();

  interface RenderProbeProps {
    render?: (value: string) => RealReact.ReactNode;
    sorter?: (left: number, right: number) => number;
  }

  function RenderProbe(_props: RenderProbeProps) {
    return null;
  }
  const VueRenderProbe = reactToVue(RenderProbe, {
    vueInterop: {
      props: {
        render: {
          callback: {
            returns: 'vue-node',
          },
        },
      },
    },
  });
  type VueRenderProbeProps = PropsOf<typeof VueRenderProbe>;
  const renderProbeProps: VueRenderProbeProps = {
    render: (value: string) => h('span', value),
    sorter: (left: number, right: number) => left - right,
  };
  renderProbeProps.render?.('x');
  renderProbeProps.sorter?.(1, 2);

  interface NodeCallbackProbeProps {
    renderNode?: (node: RealReact.ReactNode) => RealReact.ReactNode;
  }

  function NodeCallbackProbe(_props: NodeCallbackProbeProps) {
    return null;
  }
  const VueNodeCallbackProbe = reactToVue(NodeCallbackProbe, {
    vueInterop: {
      props: {
        renderNode: {
          callback: {
            args: { 0: 'react-node' },
            returns: 'vue-node',
          },
        },
      },
    },
  });
  const nodeCallbackProps = {} as PropsOf<typeof VueNodeCallbackProbe>;
  nodeCallbackProps.renderNode?.(h('span', 'node'));
  // @ts-expect-error react-node callback args are exposed as Vue VNodeChild
  nodeCallbackProps.renderNode?.(Symbol('invalid-node'));

  interface SlotProbeProps {
    children?: (label: string) => RealReact.ReactNode;
    header?: (title: string, count: number) => RealReact.ReactNode;
    icon?: (node: RealReact.ReactNode) => RealReact.ReactNode;
  }

  function SlotProbe(_props: SlotProbeProps) {
    return null;
  }
  const VueSlotProbe = reactToVue(SlotProbe, {
    vueInterop: {
      slots: {
        default: {
          scope: ['label'],
          callback: {
            returns: 'vue-node',
          },
        },
        header: {
          scope: ['title', 'count'],
          callback: {
            returns: 'vue-node',
          },
        },
        icon: {
          scope: ['node'],
          callback: {
            args: { 0: 'react-node' },
            returns: 'vue-node',
          },
        },
      },
    },
  });
  const slotProbeInstance = {} as InstanceType<typeof VueSlotProbe>;
  slotProbeInstance.$slots.default?.({ label: 'slot' });
  slotProbeInstance.$slots.header?.({ title: 'title', count: 1 });
  slotProbeInstance.$slots.icon?.({ node: h('span', 'icon') });
  // @ts-expect-error slot scope has the declared key
  slotProbeInstance.$slots.default?.({ missing: 'slot' });
  // @ts-expect-error slot scope count comes from the second callback argument
  slotProbeInstance.$slots.header?.({ title: 'title', count: '1' });
  // @ts-expect-error react-node callback args are exposed as Vue VNodeChild
  slotProbeInstance.$slots.icon?.({ node: Symbol('invalid-node') });
  h(
    VueSlotProbe,
    {},
    {
      default: ({ label }: { label: string }) => h('span', label),
      header: ({ title, count }: { title: string; count: number }) =>
        h('strong', `${title}:${count}`),
    }
  );

  const plainSlotInstance = {} as InstanceType<typeof VFunctionComponent1>;
  plainSlotInstance.$slots.default?.();
  // @ts-expect-error default slots without an explicit scope take no arguments
  plainSlotInstance.$slots.default?.({});

  interface NodeValueProbeProps {
    icon?: RealReact.ReactNode;
  }
  function NodeValueProbe(_props: NodeValueProbeProps) {
    return null;
  }
  const VueNodeValueProbe = reactToVue(NodeValueProbe, {
    vueInterop: {
      props: { icon: { value: 'vue-node' } },
    },
  });
  const nodeValueProps: PropsOf<typeof VueNodeValueProbe> = {
    icon: h('span', 'icon'),
  };
  nodeValueProps.icon;

  const PlainRenderProbe = reactToVue(RenderProbe);
  const plainRenderProps: PropsOf<typeof PlainRenderProbe> = {
    sorter: (left, right) => left - right,
  };
  // @ts-expect-error undeclared React callback return is not widened to Vue VNodeChild
  plainRenderProps.render = (value) => h('span', value);

  interface PublicProbe {
    readonly publicMarker: true;
  }

  const publicProbe = defineVueInteropComponent<PublicProbe>(VueRenderProbe);
  publicProbe.publicMarker;
}
