# r2v Render Props and Slots

Use this when you want to pass a React component’s render props and element props from Vue via slots.

## Core Concepts

### Element Props
Element props mean the prop value passed to a React component is already-rendered content (a React Element) or static content. This kind of prop is evaluated immediately and rendered, and the React component can use it directly, for example:
- Display it as normal content
- Process it with `React.cloneElement`
- Iterate it with `React.Children`

### Render Props
Render props mean the prop value passed to a React component is a function. The function is called inside the React component and returns a React element. Benefits:
- Receive internal state/data from the React component as arguments
- Render dynamically based on those arguments
- Enable data sharing and logic reuse between components

## React Component Example: RenderPropsComponent

```tsx
import { useState } from 'react';

export default function Counter({
  title,
  renderTitle,
  children,
}: {
  title?: any;
  renderTitle?: (count: number) => any;
  children?: any;
}) {
  const [count, setCount] = useState(0);

  return (
    <div style={{ marginBottom: 20, border: '1px solid #ddd' }}>
      <button onClick={() => setCount(count + 1)}>count: {count}</button>
      {title}
      {renderTitle?.(count)}
      {typeof children === 'function' ? children(count) : children}
    </div>
  );
}
```

This React component demonstrates three different prop patterns:
- **title**: Element prop — receives and renders static content directly
- **renderTitle**: Render prop — receives a function and calls it with `count`
- **children**: Compatible with both — can be static content or a function

## slotsTransformConfig

`slotsTransformConfig` configures how Vue slots are converted into React props.

### Options

```typescript
interface SlotTransformConfig {
  /**
   * Whether to convert the slot into an element prop (execute the slot immediately).
   *
   * Defaults:
   * - default slot: true (treated as the children element prop)
   * - other slots: false
   *
   * You can also enable it by prefixing the slot name with `element:`.
   */
  elementProp?: boolean;

  /**
   * Whether to transform the slot result into a React element.
   *
   * Default: false
   *
   * Enable this when the React component needs to operate on elements,
   * e.g. using React.Children or React.cloneElement.
   */
  transformVNode?: boolean;

  /**
   * Whether a single-node slot should be unwrapped before it is converted.
   *
   * Enable this when the React component expects a single ReactElement, for
   * example when it calls React.Children.only.
   */
  unwrapSingle?: boolean;
}
```

## `slotsTransformConfig` 与 `vNodeToElement` 的边界

一般情况下，Vue TSX 使用 r2v 后组件时不需要直接调用
`vNodeToElement`。`slotsTransformConfig` 是直接 ReactNode prop、
element prop、render prop 和 default children 的首选转换机制；`vNodeToElement`
只适合作为局部桥接工具，用于 r2v 无法通过 slot 名称识别语义的间接数据结构。

| 场景 | 推荐方式 | 是否手动 `vNodeToElement` |
| --- | --- | --- |
| default children | 使用 default slot，可按需配置 `default.transformVNode` 或 `unwrapSingle` | 不需要 |
| 直接 element prop，例如 `title`、`extra`、`icon` | 使用 named slot，并配置 `slotsTransformConfig.<prop>.elementProp` | 不需要 |
| React 组件会 `cloneElement`、`Children` 遍历或读取 element props | 在对应 slot 上启用 `transformVNode`，必要时启用 `unwrapSingle` | 不需要 |
| 直接 render prop，例如 `renderTitle(count)` | 使用 named slot/render slot，必要时启用 `transformVNode` | 通常不需要 |
| 间接字段，例如 `items[].icon`、`treeData[].title`、`options[].label` | r2v 无法知道字段语义，按组件实现判断 | 可能需要 |
| 普通 callback 返回值，例如第三方 API 要求返回 ReactNode | 按回调返回值类型和组件内部实现判断 | 可能需要 |

判断流程：

1. 如果 ReactNode 是目标 React 组件的直接 prop，先把它设计成 Vue slot，并把转换规则沉淀到 wrapper 的 `slotsTransformConfig`。
2. 如果原组件只是把值直接渲染，Vuact 渲染链路可以接受 Vue VNode，未必需要转换。
3. 如果原组件使用 `React.Children`、`React.cloneElement`、`isValidElement` 或读取 React element props，应启用 `transformVNode` 或在间接字段中局部调用 `vNodeToElement`。
4. 如果同一直接 prop 在多个 story 中都需要手动桥接，通常说明 wrapper hints 缺失，应补 `slotsTransformConfig`，而不是继续在 story 中转换。

### Example

```typescript
const VRenderPropsComponent = r2v(RenderPropsComponent, {
  slotsTransformConfig: {
    // Treat the title slot as an element prop
    title: { elementProp: true },
    // The default slot is an element prop by default; disable it here
    default: { elementProp: false },
  },
});
```

## Vue Usage (SFC)

```vue
<script setup lang="ts">
import { r2v } from 'vuact';
import RenderPropsComponent from './render-props';

const VRenderPropsComponent = r2v(RenderPropsComponent);
const VRenderPropsComponent2 = r2v(RenderPropsComponent, {
  slotsTransformConfig: {
    // Treat the title slot as an element prop
    title: { elementProp: true },
    // The default slot is an element prop by default; disable it here
    default: { elementProp: false },
  },
});
</script>

<template>
  <!-- Option 1: Use the element: prefix to treat title as an element prop -->
  <VRenderPropsComponent>
    <template #element:title>
      <div>title</div>
    </template>
  </VRenderPropsComponent>

  <!-- Option 2: Configure slotsTransformConfig to treat title as an element prop -->
  <VRenderPropsComponent2>
    <template #title>
      <div>title2</div>
    </template>
  </VRenderPropsComponent2>

  <!-- renderTitle as a render prop, receiving count -->
  <VRenderPropsComponent>
    <template #renderTitle="count">
      <div>renderTitle {{ count }}</div>
    </template>
  </VRenderPropsComponent>

  <!-- children as static content -->
  <VRenderPropsComponent>
    <div>children</div>
  </VRenderPropsComponent>

  <!-- children as a render prop, receiving count -->
  <VRenderPropsComponent>
    <template #children="count">
      <div>children {{ count }}</div>
    </template>
  </VRenderPropsComponent>

  <!-- Disable default slot elementProp so it becomes a render prop -->
  <VRenderPropsComponent2>
    <template #default="count">
      <div>children {{ count }}</div>
    </template>
  </VRenderPropsComponent2>
</template>
```

## Vue Usage (TSX)

```tsx
import { defineComponent } from 'vue';
import { r2v } from 'vuact';
import RenderPropsComponent from './render-props';

const VRenderPropsComponent = r2v(RenderPropsComponent);
const VRenderPropsComponent2 = r2v(RenderPropsComponent, {
  slotsTransformConfig: {
    title: { elementProp: true },
    default: { elementProp: false },
  },
});

export default defineComponent({
  setup: () => () => [
    <VRenderPropsComponent>
      {{ 'element:title': () => <div>title</div> }}
    </VRenderPropsComponent>,
    <VRenderPropsComponent2>
      {{ title: () => <div>title</div> }}
    </VRenderPropsComponent2>,
    <VRenderPropsComponent>
      {{ renderTitle: (count) => <div>renderTitle {count}</div> }}
    </VRenderPropsComponent>,
    <VRenderPropsComponent>
      <div>children</div>
    </VRenderPropsComponent>,
    <VRenderPropsComponent>
      {{ children: (count) => <div>children {count}</div> }}
    </VRenderPropsComponent>,
    <VRenderPropsComponent2>
      {(count) => <div>children {count}</div>}
    </VRenderPropsComponent2>,
  ],
});
```

## Vue TSX: 间接字段桥接示例

当 ReactNode 位于普通对象或数组字段中时，r2v 无法通过 slot 名称识别字段语义，
这时可以局部使用 `vNodeToElement`：

```tsx
import { vNodeToElement } from 'vuact';

const items = [
  {
    key: 'profile',
    label: 'Profile',
    icon: vNodeToElement(<span class="anticon">P</span>),
  },
];
```

不要把这个写法用于直接 prop。如果目标 API 是 `icon` 这种直接 prop，应优先让
wrapper 暴露 slot：

```tsx
const VIconButton = r2v(ReactIconButton, {
  slotsTransformConfig: {
    icon: { elementProp: true, transformVNode: true },
  },
});

export default defineComponent({
  setup: () => () => (
    <VIconButton>
      {{ icon: () => <span class="anticon">P</span> }}
    </VIconButton>
  ),
});
```
