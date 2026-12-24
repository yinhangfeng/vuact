# @vuact/antd

**TL;DR** — Ant Design (`antd`) adapted for Vuact: use Ant Design components directly in Vue 3, without installing the React runtime.
Install with `pnpm add @vuact/antd@alpha antd`; peers are `vuact`, `vuact-dom`, `vue` and `antd`.
Status: alpha, published on the `alpha` dist-tag only — the public API will still change.

## 安装

```sh
pnpm add @vuact/antd@alpha antd
```

必须显式写 `@alpha`：本包目前只发布在 `alpha` dist-tag 上，`latest` 还指向占位 mock 包，`pnpm add @vuact/antd` 装到的东西不可用。

peer 约束（`peerDependencies`）：

| 包 | 范围 |
| --- | --- |
| `vuact` | `^0.3.0-alpha.0` |
| `vuact-dom` | `^0.3.0-alpha.0` |
| `vue` | `^3.5.0` |
| `antd` | `^6.7.0` |

## 用法

从主入口 `@vuact/antd` 导入，props / events / slots 与 antd 的 React 用法一一对应：

```vue
<script setup lang="ts">
import { Button, Space } from '@vuact/antd';
</script>

<template>
  <Space>
    <Button type="primary">Primary</Button>
    <Button>Default</Button>
  </Space>
</template>
```

组件全部来自 antd 官方实现，边界与差异见下一节。

## 当前限制

- **不支持 deep import**：只暴露主入口 `.` 与 `./package.json`。antd 通过通配子路径公开的 `./dist/*`、`./es/*`、`./lib/*`、`./locale/*` 四类入口均为 `unsupported-temporary`（对应 `TODO(vuact-port-deep-import)`），`import Button from '@vuact/antd/es/button'` 这类写法不生效。完整的未支持入口以仓库内 `.vuact-port/meta.json` 为准（由 codegen 生成，随上游版本更新）。
- **受控关闭语义待 review**：`Drawer` 用 `onClose`、`Modal` 用 `onCancel` 表达关闭意图，不是标准 `open` / `onOpenChange` 受控回调。在 Vue 里这仍然可用，但是否满足 Vue 使用者对受控组件的预期尚未定论。
- **只对齐主入口导出面**：样式副作用入口、UMD 资源与 locale 直通暂未覆盖，需要样式资源时仍从 `antd` 自己取。

## 文档与示例

- Storybook（全部官方组件，完整清单见 Storybook）：https://yinhangfeng.github.io/vuact/antd/
- 适配方案、产物契约与发布流程：https://github.com/yinhangfeng/vuact/blob/next/docs/vuact-port.md

## 版本与发布

- 通道：只发 `alpha`，`latest` 暂不可用，alpha 之间 API 会变。
- 当前已发布：`0.1.0-alpha.1`（`alpha` dist-tag）。
- tag 命名空间：`antd-v*`，推 tag 触发 `.github/workflows/release-ports.yaml`，认证走 npm Trusted Publishing（OIDC）。