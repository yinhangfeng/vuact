/* eslint-disable */
import { type Ref, type VNodeChild } from 'vue';
import type RealReact from 'react';
import * as React from './react';
import { lazyReactToVue } from './lazy';
import { reactToVue } from './react-to-vue';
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

  // 测试 renderXXX 方法转换为 slots
  const VComponentWithRenderProps = reactToVue(ComponentWithRenderProps);
  type VComponentWithRenderPropsInstance = InstanceType<
    typeof VComponentWithRenderProps
  >;

  // 验证 props 和 slots 类型
  const renderPropsInstance = {} as VComponentWithRenderPropsInstance;
  renderPropsInstance.$props.string1.toLowerCase();

  // 验证 slots 类型
  const renderPropsSlots = renderPropsInstance.$slots;
  renderPropsSlots.content?.('test');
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
}
