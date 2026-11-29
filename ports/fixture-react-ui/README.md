# @vuact/fixture-react-ui

React UI 库 `@vuact-fixture/react-ui` 的 Vuact 适配包。

## 状态

- 当前已运行 scaffold 与 codegen，主入口组件、re-export、测试矩阵和 Storybook stories 已生成。
- 公开导出面以 `.vuact-port/export-manifest.json` 为准；unsupported 项和 known-diff 项需与 L4 校验保持一致。

## 兼容性边界

### Unsupported

- `./icons/close`：当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。该项标记为 `unsupported-temporary`，跟踪项为 `TODO(vuact-port-deep-import)`。
- `./sub`：当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。该项标记为 `unsupported-temporary`，跟踪项为 `TODO(vuact-port-deep-import)`。
- `./unsupported`：`server only API` 暂不进入浏览器端 port。该项标记为 `unsupported-temporary`，后续需要定义 server-only API 的 Vue 侧暴露方式。

### Known Diff

- 暂无。
