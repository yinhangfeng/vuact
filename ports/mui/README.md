# @vuact/mui

**TL;DR** — MUI (`@mui/material`) adapted for Vuact: use Material UI components directly in Vue 3, without installing the React runtime.
Install with `pnpm add @vuact/mui@alpha @mui/material @emotion/react @emotion/styled`; peers are `vuact`, `vuact-dom`, `vue`, `@mui/material` and Emotion.
Status: alpha, published on the `alpha` dist-tag only — the public API will still change.

## 安装

```sh
pnpm add @vuact/mui@alpha @mui/material @emotion/react @emotion/styled
```

必须显式写 `@alpha`：本包目前只发布在 `alpha` dist-tag 上，`latest` 还指向占位 mock 包，`pnpm add @vuact/mui` 装到的东西不可用。

peer 约束（`peerDependencies`）：

| 包 | 范围 |
| --- | --- |
| `vuact` | `^0.3.0-alpha.0` |
| `vuact-dom` | `^0.3.0-alpha.0` |
| `vue` | `^3.5.0` |
| `@mui/material` | `^9.6.0` |
| `@emotion/react` | `^11.5.0` |
| `@emotion/styled` | `^11.3.0` |

MUI 默认使用 Emotion 样式引擎，所以 Emotion 两个包必须由消费方安装。

## 用法

从主入口 `@vuact/mui` 导入组件、hooks、工具函数与类名对象，props / events / slots 与 `@mui/material` 的 React 用法一一对应：

```vue
<script setup lang="ts">
import { Button, Stack } from '@vuact/mui';
</script>

<template>
  <Stack direction="row" spacing={2}>
    <Button variant="contained">Contained</Button>
    <Button variant="outlined">Outlined</Button>
  </Stack>
</template>
```

## 当前限制

- **不支持 deep import**：只暴露主入口 `.` 与 `./package.json`，`@vuact/mui/Button`、`@vuact/mui/styles` 等非主入口路径全部是 `unsupported-temporary`，需要后续逐入口完成 r2v 分析后再开放。完整的未支持入口以仓库内 `.vuact-port/meta.json` 为准（由 codegen 生成，随上游版本更新）。
- **样式工具暂需绕行**：`css`、`keyframes`、`styled` 不能从 `@vuact/mui` 根入口导入（根入口直连时会在运行时缺失），请继续从 MUI 的样式入口取。
- **受控关闭语义待 review**：`Dialog`、`Drawer`、`Menu`、`Modal`、`Popover`、`Snackbar`、`SpeedDial`、`Tooltip` 用 `onClose` 表达关闭意图，不是标准 `open` / `onOpenChange` 受控回调；`Autocomplete` 的 `onChange` 是多参数签名（event、value、reason、details），语义是否符合 Vue 使用习惯尚未定论。
- **不在范围内**：`@mui/icons-material`、`@mui/lab`、MUI X 以及其他 MUI 家族包都不提供。

## 文档与示例

- Storybook（全部官方组件，完整清单见 Storybook）：https://yinhangfeng.github.io/vuact/mui/
- 适配方案、产物契约与发布流程：https://github.com/yinhangfeng/vuact/blob/next/docs/vuact-port.md

## 版本与发布

- 通道：只发 `alpha`，`latest` 暂不可用，alpha 之间 API 会变。
- 当前已发布：`0.1.0-alpha.1`（`alpha` dist-tag）。
- tag 命名空间：`mui-v*`，推 tag 触发 `.github/workflows/release-ports.yaml`，认证走 npm Trusted Publishing（OIDC）。