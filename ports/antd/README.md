# @vuact/antd

React UI 库 `antd` 的 Vuact 适配包。

## 状态

- 已运行 codegen 并生成组件 wrapper、测试矩阵和 Storybook stories。
- 当前支持主入口 `.` 与 `./package.json`；deep import 在 Beta 阶段暂不支持。
- 可视化验收入口使用 Storybook，不再使用 playground。

## Storybook

`stories/generated/` 由后续 story generator 生成全组件 stories，`stories/manual/` 用于人工补充复杂组件场景。

```bash
pnpm storybook
pnpm storybook:build
```

## 测试矩阵

- L1：静态契约层，校验 wrapper、re-export 和 package exports 基础结构。
- L2：jsdom 行为层，使用 Vitest + jsdom + Vue Test Utils。
- L3：浏览器视觉层，使用 Storybook + Playwright。
- L4：发布完整性层，校验官方公开导出面、coverage、unsupported 与 known-diff。

```bash
pnpm test:l1
pnpm test:l2
pnpm test:l3
pnpm test:l4
```

## unsupported

- `./dist/*`：antd 通过通配子路径公开 dist 资源；Beta 阶段暂不展开资源入口，后续需要明确样式和 UMD 资源的 sideEffects 与导出策略。
- `./es/*`：antd 通过通配子路径公开 es 构建产物；Beta 阶段暂不展开 deep import 文件，后续需要按 package exports 通配规则枚举并逐入口完成 r2v 分析。
- `./lib/*`：antd 通过通配子路径公开 lib 构建产物；Beta 阶段暂不展开 deep import 文件，后续需要按 package exports 通配规则枚举并逐入口完成 r2v 分析。
- `./locale/*`：antd 通过通配子路径公开 locale 资源；Beta 阶段暂不展开 locale 子路径，后续需要明确 locale 直通导出与类型策略。

上述 unsupported 项均为 `unsupported-temporary`，对应 TODO：`TODO(vuact-port-deep-import)`。

## known-diff

- L2 Vitest/jsdom 已通过 `ssr.noExternal`、React/Vuact alias、targeted rc ESM root aliases 与 `ResizeObserver` polyfill 修复一批真实 React hook 泄漏；`Empty`、20 个静态展示组件以及 32 条 alias/wrapper/polyfill-unblocked 断言已使用普通断言。当前仍有 39 条 `it.fails`，主要记录 controlled update、overlay portal/timing、DOM/layout API 与更深层 AntD/rc runtime interop，用户仍可通过 Storybook/Playwright L3 验证完整组件行为。
- Storybook 对 PascalCase display name 会折叠 story id；维护 component-e2e 时需要以 Storybook 实际 id 为准，生成器或 skill 后续应读取 story metadata，避免 PascalCase 组件 URL 推导错误。

## review-cases

- `Drawer`：使用 `onClose` 表达关闭意图，不是标准 `open/onOpenChange` 受控回调，需要人工确认是否满足 Vue 使用语义。
- `Modal`：使用 `onCancel` 表达关闭意图，不是标准 `open/onOpenChange` 受控回调，需要人工确认是否满足 Vue 使用语义。
