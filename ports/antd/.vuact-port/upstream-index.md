# Upstream Evidence Index

- Port: @vuact/antd
- Source package: antd
- Source repository: https://github.com/ant-design/ant-design.git
- Upstream path: ports/antd/.vuact-port/upstream
- Upstream revision: 2ae5216055df1c98b53bd9454af4ebc8ffa4e89d
- Generated at: 2026-05-17 14:35:00
- Analyzer: vuact-upstream-analyzer

## Repository Map

- Component source roots: `components/<component>/`，核心入口通常为 `index.tsx` / `index.ts`，复杂组件拆分为同目录多个 `.tsx` 文件。
- Test roots: `components/<component>/__tests__/`，共享测试工具在 `tests/shared/`，测试框架为 Jest + @testing-library/react。
- Demo roots: `components/<component>/demo/`，demo 同时包含 `.tsx` 可执行示例和 `.md` 文档片段。
- Docs roots: `components/<component>/index.en-US.md` 与 `components/<component>/index.zh-CN.md`。
- Website/storybook roots: dumi 站点配置在 `.dumirc.ts` 与 `.dumi/`，当前上游不使用 Storybook 作为主文档站。
- Build/doc framework: `antd-tools` 构建、`dumi` 文档站、`jest` 测试、CSS-in-JS + Design Token。
- Naming conventions: React 导出为 PascalCase，源码目录多为 kebab-case；`QRCode` 对应 `qr-code`，`Row` / `Col` 的文档与 demo 主要归属 `grid`。

## Component Index

### Affix

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/affix/index.tsx, components/affix/utils.ts
- Upstream tests: components/affix/__tests__/demo.test.tsx, components/affix/__tests__/a11y.test.ts, components/affix/__tests__/Affix.test.tsx, components/affix/__tests__/demo-extend.test.ts, components/affix/__tests__/image.test.ts
- Upstream demos: components/affix/demo/basic.tsx, components/affix/demo/basic.md, components/affix/demo/debug.md, components/affix/demo/debug.tsx, components/affix/demo/on-change.md, components/affix/demo/on-change.tsx
- Upstream docs: components/affix/index.en-US.md, components/affix/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 布局/容器展示语义
- Suggested manual story: 选择 basic/align/size 或 grid 类 demo，展示布局效果和 children。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开真实 story，断言核心内容可见且没有 sb-show-errordisplay。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Alert

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/alert/index.tsx, components/alert/Alert.tsx, components/alert/ErrorBoundary.tsx
- Upstream tests: components/alert/__tests__/index.test.tsx, components/alert/__tests__/demo.test.ts, components/alert/__tests__/a11y.test.ts, components/alert/__tests__/demo-extend.test.ts, components/alert/__tests__/demo-semantic.test.tsx, components/alert/__tests__/image.test.ts
- Upstream demos: components/alert/demo/basic.tsx, components/alert/demo/basic.md, components/alert/demo/action.md, components/alert/demo/action.tsx, components/alert/demo/banner.md, components/alert/demo/banner.tsx
- Upstream docs: components/alert/index.en-US.md, components/alert/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 静态展示或 children/slot 展示语义
- Suggested manual story: 选择 basic demo，展示真实文本、children 或核心视觉状态。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开真实 story，断言核心内容可见且没有 sb-show-errordisplay。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Anchor

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/anchor/index.tsx, components/anchor/Anchor.tsx, components/anchor/AnchorLink.tsx, components/anchor/context.ts
- Upstream tests: components/anchor/__tests__/demo.test.tsx, components/anchor/__tests__/a11y.test.ts, components/anchor/__tests__/Anchor.test.tsx, components/anchor/__tests__/cached-context.test.tsx, components/anchor/__tests__/demo-extend.test.ts, components/anchor/__tests__/demo-semantic.test.tsx
- Upstream demos: components/anchor/demo/basic.tsx, components/anchor/demo/basic.md, components/anchor/demo/customizeHighlight.md, components/anchor/demo/customizeHighlight.tsx, components/anchor/demo/horizontal.md, components/anchor/demo/horizontal.tsx
- Upstream docs: components/anchor/index.en-US.md, components/anchor/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 静态展示或 children/slot 展示语义
- Suggested manual story: 选择 basic demo，展示真实文本、children 或核心视觉状态。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开真实 story，断言核心内容可见且没有 sb-show-errordisplay。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### App

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/app/index.tsx, components/app/App.tsx, components/app/context.ts, components/app/useApp.ts
- Upstream tests: components/app/__tests__/index.test.tsx, components/app/__tests__/demo.test.ts, components/app/__tests__/a11y.test.ts, components/app/__tests__/demo-extend.test.ts, components/app/__tests__/image.test.ts
- Upstream demos: components/app/demo/basic.tsx, components/app/demo/basic.md, components/app/demo/config.md, components/app/demo/config.tsx
- Upstream docs: components/app/index.en-US.md, components/app/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token；全局 ConfigProvider/App context
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 上下文 provider 语义
- Suggested manual story: 选择 basic demo，展示真实文本、children 或核心视觉状态。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开真实 story，断言核心内容可见且没有 sb-show-errordisplay。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### AutoComplete

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/auto-complete/index.tsx, components/auto-complete/AutoComplete.tsx
- Upstream tests: components/auto-complete/__tests__/index.test.tsx, components/auto-complete/__tests__/demo.test.tsx, components/auto-complete/__tests__/a11y.test.ts, components/auto-complete/__tests__/demo-extend.test.ts, components/auto-complete/__tests__/demo-semantic.test.tsx, components/auto-complete/__tests__/focus.test.tsx
- Upstream demos: components/auto-complete/demo/basic.tsx, components/auto-complete/demo/basic.md, components/auto-complete/demo/AutoComplete-and-Select.md, components/auto-complete/demo/AutoComplete-and-Select.tsx, components/auto-complete/demo/allowClear.md, components/auto-complete/demo/allowClear.tsx
- Upstream docs: components/auto-complete/index.en-US.md, components/auto-complete/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 表单/受控输入交互
- Suggested manual story: 选择 basic/size/status 或 form 相关 demo，展示受控值与用户输入。
- Suggested component test: mount 受控示例，触发 click/change/input 后断言 update payload 或可见状态。
- Suggested component-e2e: 打开真实 story，执行 fill/click/select/keyboard，断言 UI 状态变化。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Avatar

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/avatar/index.tsx, components/avatar/Avatar.tsx, components/avatar/AvatarContext.ts, components/avatar/AvatarGroup.tsx
- Upstream tests: components/avatar/__tests__/demo.test.tsx, components/avatar/__tests__/a11y.test.ts, components/avatar/__tests__/Avatar.test.tsx, components/avatar/__tests__/demo-extend.test.ts, components/avatar/__tests__/image.test.ts
- Upstream demos: components/avatar/demo/basic.tsx, components/avatar/demo/basic.md, components/avatar/demo/badge.md, components/avatar/demo/badge.tsx, components/avatar/demo/dynamic.md, components/avatar/demo/dynamic.tsx
- Upstream docs: components/avatar/index.en-US.md, components/avatar/index.zh-CN.md
- Related components: Avatar.Group
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 静态展示或 children/slot 展示语义
- Suggested manual story: 选择 basic demo，展示真实文本、children 或核心视觉状态。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开真实 story，断言核心内容可见且没有 sb-show-errordisplay。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### BackTop

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/back-top/index.tsx
- Upstream tests: components/back-top/__tests__/index.test.tsx, components/back-top/__tests__/demo.test.tsx, components/back-top/__tests__/a11y.test.ts, components/back-top/__tests__/demo-extend.test.ts
- Upstream demos: components/back-top/demo/basic.tsx, components/back-top/demo/basic.md
- Upstream docs: 未找到组件级 docs；需要人工确认相关组件目录
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 静态展示或 children/slot 展示语义
- Suggested manual story: 选择 basic demo，展示真实文本、children 或核心视觉状态。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开真实 story，断言核心内容可见且没有 sb-show-errordisplay。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Badge

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/badge/index.tsx, components/badge/Badge.tsx, components/badge/Ribbon.tsx, components/badge/ScrollNumber.tsx, components/badge/SingleNumber.tsx
- Upstream tests: components/badge/__tests__/index.test.tsx, components/badge/__tests__/demo.test.tsx, components/badge/__tests__/a11y.test.ts, components/badge/__tests__/demo-extend.test.ts, components/badge/__tests__/demo-semantic.test.tsx, components/badge/__tests__/image.test.ts
- Upstream demos: components/badge/demo/basic.tsx, components/badge/demo/basic.md, components/badge/demo/size.tsx, components/badge/demo/size.md, components/badge/demo/change.md, components/badge/demo/change.tsx
- Upstream docs: components/badge/index.en-US.md, components/badge/index.zh-CN.md
- Related components: Badge.Ribbon
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 静态展示或 children/slot 展示语义
- Suggested manual story: 选择 basic demo，展示真实文本、children 或核心视觉状态。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开真实 story，断言核心内容可见且没有 sb-show-errordisplay。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### BorderBeam

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/border-beam/index.tsx, components/border-beam/BorderBeam.tsx, components/border-beam/BorderBeamEffect.tsx, components/border-beam/util.ts
- Upstream tests: components/border-beam/__tests__/index.test.tsx, components/border-beam/__tests__/demo.test.ts, components/border-beam/__tests__/a11y.test.ts, components/border-beam/__tests__/demo-extend.test.ts
- Upstream demos: components/border-beam/demo/basic.tsx, components/border-beam/demo/basic.md, components/border-beam/demo/customized-color.md, components/border-beam/demo/customized-color.tsx, components/border-beam/demo/non-uniform-radius.md, components/border-beam/demo/non-uniform-radius.tsx
- Upstream docs: components/border-beam/index.en-US.md, components/border-beam/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 静态展示或 children/slot 展示语义
- Suggested manual story: 选择 basic demo，展示真实文本、children 或核心视觉状态。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开真实 story，断言核心内容可见且没有 sb-show-errordisplay。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Breadcrumb

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/breadcrumb/index.tsx, components/breadcrumb/Breadcrumb.tsx, components/breadcrumb/BreadcrumbContext.ts, components/breadcrumb/BreadcrumbItem.tsx, components/breadcrumb/BreadcrumbSeparator.tsx, components/breadcrumb/useItemRender.tsx
- Upstream tests: components/breadcrumb/__tests__/demo.test.ts, components/breadcrumb/__tests__/a11y.test.ts, components/breadcrumb/__tests__/Breadcrumb.test.tsx, components/breadcrumb/__tests__/demo-extend.test.ts, components/breadcrumb/__tests__/demo-semantic.test.tsx, components/breadcrumb/__tests__/image.test.ts
- Upstream demos: components/breadcrumb/demo/basic.tsx, components/breadcrumb/demo/basic.md, components/breadcrumb/demo/debug-routes.md, components/breadcrumb/demo/debug-routes.tsx, components/breadcrumb/demo/overlay.md, components/breadcrumb/demo/overlay.tsx
- Upstream docs: components/breadcrumb/index.en-US.md, components/breadcrumb/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 静态展示或 children/slot 展示语义
- Suggested manual story: 选择 basic demo，展示真实文本、children 或核心视觉状态。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开真实 story，断言核心内容可见且没有 sb-show-errordisplay。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Button

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/button/index.tsx, components/button/Button.tsx, components/button/ButtonGroup.tsx, components/button/DefaultLoadingIcon.tsx, components/button/IconWrapper.tsx, components/button/buttonHelpers.tsx
- Upstream tests: components/button/__tests__/index.test.tsx, components/button/__tests__/demo.test.ts, components/button/__tests__/a11y.test.ts, components/button/__tests__/delay-timer.test.tsx, components/button/__tests__/demo-extend.test.ts, components/button/__tests__/demo-semantic.test.tsx
- Upstream demos: components/button/demo/basic.tsx, components/button/demo/basic.md, components/button/demo/size.tsx, components/button/demo/size.md, components/button/demo/disabled.tsx, components/button/demo/disabled.md
- Upstream docs: components/button/index.en-US.md, components/button/index.zh-CN.md
- Related components: Button.Group
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 静态展示或 children/slot 展示语义
- Suggested manual story: 选择 basic demo，展示真实文本、children 或核心视觉状态。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开真实 story，断言核心内容可见且没有 sb-show-errordisplay。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Calendar

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/calendar/index.tsx, components/calendar/Header.tsx, components/calendar/generateCalendar.tsx
- Upstream tests: components/calendar/__tests__/index.test.tsx, components/calendar/__tests__/demo.test.ts, components/calendar/__tests__/a11y.test.ts, components/calendar/__tests__/demo-extend.test.ts, components/calendar/__tests__/demo-semantic.test.tsx, components/calendar/__tests__/image.test.ts
- Upstream demos: components/calendar/demo/basic.tsx, components/calendar/demo/basic.md, components/calendar/demo/card.md, components/calendar/demo/card.tsx, components/calendar/demo/customize-header.md, components/calendar/demo/customize-header.tsx
- Upstream docs: components/calendar/index.en-US.md, components/calendar/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token；复杂数据源或日期/上传/树形状态
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 复杂数据或异步交互
- Suggested manual story: 选择 basic demo，展示真实文本、children 或核心视觉状态。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开复杂数据 story，断言关键行、选项、日期、上传或树节点可见。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Card

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/card/index.tsx, components/card/Card.tsx, components/card/CardGrid.tsx, components/card/CardMeta.tsx
- Upstream tests: components/card/__tests__/index.test.tsx, components/card/__tests__/demo.test.ts, components/card/__tests__/a11y.test.ts, components/card/__tests__/demo-extend.test.ts, components/card/__tests__/demo-semantic.test.tsx, components/card/__tests__/image.test.ts
- Upstream demos: components/card/demo/basic.tsx, components/card/demo/basic.md, components/card/demo/border-less.md, components/card/demo/border-less.tsx, components/card/demo/flexible-content.md, components/card/demo/flexible-content.tsx
- Upstream docs: components/card/index.en-US.md, components/card/index.zh-CN.md
- Related components: Card.Grid, Card.Meta
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 静态展示或 children/slot 展示语义
- Suggested manual story: 选择 basic demo，展示真实文本、children 或核心视觉状态。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开真实 story，断言核心内容可见且没有 sb-show-errordisplay。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Carousel

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/carousel/index.tsx
- Upstream tests: components/carousel/__tests__/index.test.tsx, components/carousel/__tests__/demo.test.ts, components/carousel/__tests__/a11y.test.ts, components/carousel/__tests__/demo-extend.test.ts, components/carousel/__tests__/image.test.ts
- Upstream demos: components/carousel/demo/basic.tsx, components/carousel/demo/basic.md, components/carousel/demo/arrows.md, components/carousel/demo/arrows.tsx, components/carousel/demo/autoplay.md, components/carousel/demo/autoplay.tsx
- Upstream docs: components/carousel/index.en-US.md, components/carousel/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 静态展示或 children/slot 展示语义
- Suggested manual story: 选择 basic demo，展示真实文本、children 或核心视觉状态。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开真实 story，断言核心内容可见且没有 sb-show-errordisplay。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Cascader

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/cascader/index.tsx, components/cascader/Panel.tsx
- Upstream tests: components/cascader/__tests__/index.test.tsx, components/cascader/__tests__/demo.test.tsx, components/cascader/__tests__/a11y.test.ts, components/cascader/__tests__/demo-extend.test.ts, components/cascader/__tests__/demo-semantic.test.tsx, components/cascader/__tests__/image.test.ts
- Upstream demos: components/cascader/demo/basic.tsx, components/cascader/demo/basic.md, components/cascader/demo/size.tsx, components/cascader/demo/size.md, components/cascader/demo/change-on-select.md, components/cascader/demo/change-on-select.tsx
- Upstream docs: components/cascader/index.en-US.md, components/cascader/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token；portal、motion、popup container 与浏览器布局 API；复杂数据源或日期/上传/树形状态
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 表单/受控输入交互；弹层 open/close 或 hover/click 交互；复杂数据或异步交互
- Suggested manual story: 选择 basic/open 相关 demo，保证弹层内容默认可见且可关闭。
- Suggested component test: mount 受控示例，触发 click/change/input 后断言 update payload 或可见状态。
- Suggested component-e2e: 打开真实 Storybook story，执行 click/hover/Escape/outside click，断言 portal 内容出现或消失。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Checkbox

- Vuact manifest entry: cases=smoke, model, event; configSource=manual
- Upstream source: components/checkbox/index.tsx, components/checkbox/Checkbox.tsx, components/checkbox/Group.tsx, components/checkbox/GroupContext.ts, components/checkbox/useBubbleLock.ts
- Upstream tests: components/checkbox/__tests__/demo.test.tsx, components/checkbox/__tests__/a11y.test.ts, components/checkbox/__tests__/checkbox.test.tsx, components/checkbox/__tests__/demo-extend.test.ts, components/checkbox/__tests__/demo-semantic.test.tsx, components/checkbox/__tests__/group.test.tsx
- Upstream demos: components/checkbox/demo/basic.tsx, components/checkbox/demo/basic.md, components/checkbox/demo/disabled.tsx, components/checkbox/demo/disabled.md, components/checkbox/demo/check-all.md, components/checkbox/demo/check-all.tsx
- Upstream docs: components/checkbox/index.en-US.md, components/checkbox/index.zh-CN.md
- Related components: Checkbox.Group
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: Vue wrapper 已推断 model/update 语义；存在事件回调 case；表单/受控输入交互
- Suggested manual story: 选择 basic/size/status 或 form 相关 demo，展示受控值与用户输入。
- Suggested component test: mount 受控示例，触发 click/change/input 后断言 update payload 或可见状态。
- Suggested component-e2e: 打开真实 story，执行 fill/click/select/keyboard，断言 UI 状态变化。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Col

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/col/index.tsx
- Upstream tests: components/grid/__tests__/index.test.tsx, components/grid/__tests__/demo.test.ts, components/grid/__tests__/a11y.test.ts, components/grid/__tests__/cached-row-context.test.tsx, components/grid/__tests__/demo-extend.test.ts, components/grid/__tests__/gap.test.tsx
- Upstream demos: components/grid/demo/basic.tsx, components/grid/demo/basic.md, components/grid/demo/flex-align.md, components/grid/demo/flex-align.tsx, components/grid/demo/flex-order.md, components/grid/demo/flex-order.tsx
- Upstream docs: components/grid/index.en-US.md, components/grid/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 布局/容器展示语义
- Suggested manual story: 选择 basic/align/size 或 grid 类 demo，展示布局效果和 children。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开真实 story，断言核心内容可见且没有 sb-show-errordisplay。
- Evidence confidence: medium
- Notes: 证据主要来自相关目录或部分路径，补真实测试前建议再打开上游文件确认细节。

### Collapse

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/collapse/index.tsx, components/collapse/Collapse.tsx, components/collapse/CollapsePanel.tsx
- Upstream tests: components/collapse/__tests__/index.test.tsx, components/collapse/__tests__/demo.test.ts, components/collapse/__tests__/a11y.test.ts, components/collapse/__tests__/demo-extend.test.ts, components/collapse/__tests__/demo-semantic.test.tsx, components/collapse/__tests__/image.test.ts
- Upstream demos: components/collapse/demo/basic.tsx, components/collapse/demo/basic.md, components/collapse/demo/size.tsx, components/collapse/demo/size.md, components/collapse/demo/accordion.md, components/collapse/demo/accordion.tsx
- Upstream docs: components/collapse/index.en-US.md, components/collapse/index.zh-CN.md
- Related components: Collapse.Panel
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 静态展示或 children/slot 展示语义
- Suggested manual story: 选择 basic demo，展示真实文本、children 或核心视觉状态。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开真实 story，断言核心内容可见且没有 sb-show-errordisplay。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### ColorPicker

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/color-picker/index.tsx, components/color-picker/ColorPicker.tsx, components/color-picker/ColorPickerPanel.tsx, components/color-picker/color.ts, components/color-picker/context.ts, components/color-picker/interface.ts
- Upstream tests: components/color-picker/__tests__/index.test.tsx, components/color-picker/__tests__/demo.test.tsx, components/color-picker/__tests__/a11y.test.ts, components/color-picker/__tests__/components.test.tsx, components/color-picker/__tests__/demo-extend.test.ts, components/color-picker/__tests__/demo-semantic.test.tsx
- Upstream demos: components/color-picker/demo/size.tsx, components/color-picker/demo/size.md, components/color-picker/demo/disabled.tsx, components/color-picker/demo/disabled.md, components/color-picker/demo/allowClear.md, components/color-picker/demo/allowClear.tsx
- Upstream docs: components/color-picker/index.en-US.md, components/color-picker/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token；portal、motion、popup container 与浏览器布局 API
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 表单/受控输入交互；弹层 open/close 或 hover/click 交互
- Suggested manual story: 选择 basic/open 相关 demo，保证弹层内容默认可见且可关闭。
- Suggested component test: mount 受控示例，触发 click/change/input 后断言 update payload 或可见状态。
- Suggested component-e2e: 打开真实 Storybook story，执行 click/hover/Escape/outside click，断言 portal 内容出现或消失。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### ConfigProvider

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/config-provider/index.tsx, components/config-provider/DisabledContext.tsx, components/config-provider/MotionWrapper.tsx, components/config-provider/PropWarning.tsx, components/config-provider/SizeContext.tsx, components/config-provider/context.ts
- Upstream tests: components/config-provider/__tests__/index.test.tsx, components/config-provider/__tests__/a11y.test.ts, components/config-provider/__tests__/button.test.tsx, components/config-provider/__tests__/components.test.tsx, components/config-provider/__tests__/container.test.tsx, components/config-provider/__tests__/cssinjs.test.tsx
- Upstream demos: components/config-provider/demo/size.tsx, components/config-provider/demo/size.md, components/config-provider/demo/direction.md, components/config-provider/demo/direction.tsx, components/config-provider/demo/holderRender.md, components/config-provider/demo/holderRender.tsx
- Upstream docs: components/config-provider/index.en-US.md, components/config-provider/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token；全局 ConfigProvider/App context
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 上下文 provider 语义
- Suggested manual story: 选择 basic demo，展示真实文本、children 或核心视觉状态。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开真实 story，断言核心内容可见且没有 sb-show-errordisplay。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### DatePicker

- Vuact manifest entry: cases=smoke, model, event; configSource=manual
- Upstream source: components/date-picker/index.tsx, components/date-picker/PickerButton.tsx, components/date-picker/util.ts
- Upstream tests: components/date-picker/__tests__/demo.test.tsx, components/date-picker/__tests__/a11y.test.ts, components/date-picker/__tests__/DatePicker.test.tsx, components/date-picker/__tests__/QuarterPicker.test.tsx, components/date-picker/__tests__/RangePicker.test.tsx, components/date-picker/__tests__/WeekPicker.test.tsx
- Upstream demos: components/date-picker/demo/basic.tsx, components/date-picker/demo/basic.md, components/date-picker/demo/size.tsx, components/date-picker/demo/size.md, components/date-picker/demo/disabled.tsx, components/date-picker/demo/disabled.md
- Upstream docs: components/date-picker/index.en-US.md, components/date-picker/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token；portal、motion、popup container 与浏览器布局 API；复杂数据源或日期/上传/树形状态
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: Vue wrapper 已推断 model/update 语义；存在事件回调 case；表单/受控输入交互；弹层 open/close 或 hover/click 交互；复杂数据或异步交互
- Suggested manual story: 选择 basic/open 相关 demo，保证弹层内容默认可见且可关闭。
- Suggested component test: mount 受控示例，触发 click/change/input 后断言 update payload 或可见状态。
- Suggested component-e2e: 打开真实 Storybook story，执行 click/hover/Escape/outside click，断言 portal 内容出现或消失。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Descriptions

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/descriptions/index.tsx, components/descriptions/Cell.tsx, components/descriptions/DescriptionsContext.ts, components/descriptions/Item.ts, components/descriptions/Row.tsx, components/descriptions/constant.ts
- Upstream tests: components/descriptions/__tests__/index.test.tsx, components/descriptions/__tests__/demo.test.ts, components/descriptions/__tests__/a11y.test.ts, components/descriptions/__tests__/demo-extend.test.ts, components/descriptions/__tests__/demo-semantic.test.tsx, components/descriptions/__tests__/hooks.test.tsx
- Upstream demos: components/descriptions/demo/basic.tsx, components/descriptions/demo/basic.md, components/descriptions/demo/size.tsx, components/descriptions/demo/size.md, components/descriptions/demo/block.md, components/descriptions/demo/block.tsx
- Upstream docs: components/descriptions/index.en-US.md, components/descriptions/index.zh-CN.md
- Related components: Descriptions.Item
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 静态展示或 children/slot 展示语义
- Suggested manual story: 选择 basic demo，展示真实文本、children 或核心视觉状态。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开真实 story，断言核心内容可见且没有 sb-show-errordisplay。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Divider

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/divider/index.tsx
- Upstream tests: components/divider/__tests__/index.test.tsx, components/divider/__tests__/demo.test.ts, components/divider/__tests__/a11y.test.ts, components/divider/__tests__/demo-extend.test.ts, components/divider/__tests__/demo-semantic.test.tsx, components/divider/__tests__/image.test.ts
- Upstream demos: components/divider/demo/size.tsx, components/divider/demo/size.md, components/divider/demo/customize-style.md, components/divider/demo/customize-style.tsx, components/divider/demo/horizontal.md, components/divider/demo/horizontal.tsx
- Upstream docs: components/divider/index.en-US.md, components/divider/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 布局/容器展示语义
- Suggested manual story: 选择 basic/align/size 或 grid 类 demo，展示布局效果和 children。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开真实 story，断言核心内容可见且没有 sb-show-errordisplay。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Drawer

- Vuact manifest entry: cases=smoke, model, event; configSource=mixed
- Upstream source: components/drawer/index.ts, components/drawer/Drawer.tsx, components/drawer/DrawerPanel.tsx, components/drawer/useFocusable.ts
- Upstream tests: components/drawer/__tests__/demo.test.ts, components/drawer/__tests__/a11y.test.ts, components/drawer/__tests__/Drawer.test.tsx, components/drawer/__tests__/DrawerEvent.test.tsx, components/drawer/__tests__/MultiDrawer.test.tsx, components/drawer/__tests__/demo-extend.test.tsx
- Upstream demos: components/drawer/demo/size.tsx, components/drawer/demo/size.md, components/drawer/demo/basic-right.md, components/drawer/demo/basic-right.tsx, components/drawer/demo/closable-placement.md, components/drawer/demo/closable-placement.tsx
- Upstream docs: components/drawer/index.en-US.md, components/drawer/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token；portal、motion、popup container 与浏览器布局 API
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: Vue wrapper 已推断 model/update 语义；存在事件回调 case；弹层 open/close 或 hover/click 交互
- Suggested manual story: 复用 basic/size/mask demo，覆盖 open 与 onClose。
- Suggested component test: mount 打开状态，断言弹层/trigger 内容存在；关闭动作若受 runtime 限制则记录 known diff。
- Suggested component-e2e: 打开真实 Storybook story，执行 click/hover/Escape/outside click，断言 portal 内容出现或消失。
- Evidence confidence: high
- Notes: review case Drawer:review:1: Drawer 使用 onClose 表达关闭意图，不是标准 open/onOpenChange 受控回调。

### Dropdown

- Vuact manifest entry: cases=smoke, model, event; configSource=manual
- Upstream source: components/dropdown/index.tsx, components/dropdown/dropdown-button.tsx, components/dropdown/dropdown.tsx
- Upstream tests: components/dropdown/__tests__/index.test.tsx, components/dropdown/__tests__/demo.test.tsx, components/dropdown/__tests__/a11y.test.ts, components/dropdown/__tests__/demo-extend.test.ts, components/dropdown/__tests__/demo-semantic.test.tsx, components/dropdown/__tests__/dropdown-button.test.tsx
- Upstream demos: components/dropdown/demo/basic.tsx, components/dropdown/demo/basic.md, components/dropdown/demo/arrow-center.md, components/dropdown/demo/arrow-center.tsx, components/dropdown/demo/arrow.md, components/dropdown/demo/arrow.tsx
- Upstream docs: components/dropdown/index.en-US.md, components/dropdown/index.zh-CN.md
- Related components: Dropdown.Button
- Required provider/context: AntD CSS-in-JS runtime 与 theme token；portal、motion、popup container 与浏览器布局 API
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: Vue wrapper 已推断 model/update 语义；存在事件回调 case；弹层 open/close 或 hover/click 交互
- Suggested manual story: 选择 basic/open 相关 demo，保证弹层内容默认可见且可关闭。
- Suggested component test: mount 打开状态，断言弹层/trigger 内容存在；关闭动作若受 runtime 限制则记录 known diff。
- Suggested component-e2e: 打开真实 Storybook story，执行 click/hover/Escape/outside click，断言 portal 内容出现或消失。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Empty

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/empty/index.tsx, components/empty/empty.tsx, components/empty/simple.tsx
- Upstream tests: components/empty/__tests__/index.test.tsx, components/empty/__tests__/demo.test.ts, components/empty/__tests__/a11y.test.ts, components/empty/__tests__/demo-extend.test.ts, components/empty/__tests__/demo-semantic.test.tsx, components/empty/__tests__/image.test.ts
- Upstream demos: components/empty/demo/basic.tsx, components/empty/demo/basic.md, components/empty/demo/config-provider.md, components/empty/demo/config-provider.tsx, components/empty/demo/customize.md, components/empty/demo/customize.tsx
- Upstream docs: components/empty/index.en-US.md, components/empty/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 静态展示或 children/slot 展示语义
- Suggested manual story: 选择 basic demo，展示真实文本、children 或核心视觉状态。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开真实 story，断言核心内容可见且没有 sb-show-errordisplay。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Flex

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/flex/index.tsx, components/flex/interface.ts, components/flex/utils.ts
- Upstream tests: components/flex/__tests__/index.test.tsx, components/flex/__tests__/demo.test.ts, components/flex/__tests__/a11y.test.ts, components/flex/__tests__/demo-extend.test.ts, components/flex/__tests__/image.test.ts
- Upstream demos: components/flex/demo/basic.tsx, components/flex/demo/basic.md, components/flex/demo/align.md, components/flex/demo/align.tsx, components/flex/demo/combination.md, components/flex/demo/combination.tsx
- Upstream docs: components/flex/index.en-US.md, components/flex/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 布局/容器展示语义
- Suggested manual story: 选择 basic/align/size 或 grid 类 demo，展示布局效果和 children。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开真实 story，断言核心内容可见且没有 sb-show-errordisplay。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### FloatButton

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/float-button/index.tsx, components/float-button/FloatButton.tsx, components/float-button/BackTop.tsx, components/float-button/FloatButtonGroup.tsx, components/float-button/PurePanel.tsx, components/float-button/context.ts
- Upstream tests: components/float-button/__tests__/index.test.tsx, components/float-button/__tests__/demo.test.ts, components/float-button/__tests__/a11y.test.ts, components/float-button/__tests__/back-top.test.tsx, components/float-button/__tests__/demo-extend.test.ts, components/float-button/__tests__/demo-semantic.test.tsx
- Upstream demos: components/float-button/demo/basic.tsx, components/float-button/demo/basic.md, components/float-button/demo/back-top.md, components/float-button/demo/back-top.tsx, components/float-button/demo/badge-debug.md, components/float-button/demo/badge-debug.tsx
- Upstream docs: components/float-button/index.en-US.md, components/float-button/index.zh-CN.md
- Related components: FloatButton.Group, FloatButton.BackTop
- Required provider/context: AntD CSS-in-JS runtime 与 theme token；portal、motion、popup container 与浏览器布局 API
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 弹层 open/close 或 hover/click 交互
- Suggested manual story: 选择 basic/open 相关 demo，保证弹层内容默认可见且可关闭。
- Suggested component test: mount 打开状态，断言弹层/trigger 内容存在；关闭动作若受 runtime 限制则记录 known diff。
- Suggested component-e2e: 打开真实 Storybook story，执行 click/hover/Escape/outside click，断言 portal 内容出现或消失。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Form

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/form/index.tsx, components/form/Form.tsx, components/form/ErrorList.tsx, components/form/FormItemInput.tsx, components/form/FormItemLabel.tsx, components/form/FormList.tsx
- Upstream tests: components/form/__tests__/index.test.tsx, components/form/__tests__/demo.test.tsx, components/form/__tests__/a11y.test.ts, components/form/__tests__/demo-extend.test.ts, components/form/__tests__/demo-semantic.test.tsx, components/form/__tests__/image.test.ts
- Upstream demos: components/form/demo/basic.tsx, components/form/demo/basic.md, components/form/demo/size.tsx, components/form/demo/size.md, components/form/demo/disabled.tsx, components/form/demo/disabled.md
- Upstream docs: components/form/index.en-US.md, components/form/index.zh-CN.md
- Related components: Form.Item, Form.List, Form.Provider, ErrorList
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 静态展示或 children/slot 展示语义
- Suggested manual story: 优先复用 login/basic demo，生成表单登录组合 story。
- Suggested component test: mount 登录表单，断言 Username/Password 字段和 submit 按钮；复杂校验先保留 blocked。
- Suggested component-e2e: 打开真实 story，断言核心内容可见且没有 sb-show-errordisplay。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Image

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/image/index.tsx, components/image/PreviewGroup.tsx, components/image/Progress.tsx
- Upstream tests: components/image/__tests__/index.test.tsx, components/image/__tests__/demo.test.ts, components/image/__tests__/a11y.test.ts, components/image/__tests__/demo-extend.test.ts, components/image/__tests__/demo-semantic.test.tsx, components/image/__tests__/deprecated.test.tsx
- Upstream demos: components/image/demo/basic.tsx, components/image/demo/basic.md, components/image/demo/controlled-preview.md, components/image/demo/controlled-preview.tsx, components/image/demo/coverPlacement.md, components/image/demo/coverPlacement.tsx
- Upstream docs: components/image/index.en-US.md, components/image/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token；portal、motion、popup container 与浏览器布局 API
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 弹层 open/close 或 hover/click 交互
- Suggested manual story: 选择 basic/open 相关 demo，保证弹层内容默认可见且可关闭。
- Suggested component test: mount 打开状态，断言弹层/trigger 内容存在；关闭动作若受 runtime 限制则记录 known diff。
- Suggested component-e2e: 打开真实 Storybook story，执行 click/hover/Escape/outside click，断言 portal 内容出现或消失。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Input

- Vuact manifest entry: cases=smoke, model, event; configSource=manual
- Upstream source: components/input/index.tsx, components/input/Input.tsx, components/input/Group.tsx, components/input/Password.tsx, components/input/Search.tsx, components/input/TextArea.tsx
- Upstream tests: components/input/__tests__/index.test.tsx, components/input/__tests__/demo.test.tsx, components/input/__tests__/a11y.test.ts, components/input/__tests__/Password.test.tsx, components/input/__tests__/Search.test.tsx, components/input/__tests__/demo-extend.test.ts
- Upstream demos: components/input/demo/basic.tsx, components/input/demo/basic.md, components/input/demo/size.tsx, components/input/demo/size.md, components/input/demo/addon.md, components/input/demo/addon.tsx
- Upstream docs: components/input/index.en-US.md, components/input/index.zh-CN.md
- Related components: Input.Search, Input.TextArea, Input.Password, Input.Group, Input.OTP
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: Vue wrapper 已推断 model/update 语义；存在事件回调 case；表单/受控输入交互
- Suggested manual story: 选择 basic/size/status 或 form 相关 demo，展示受控值与用户输入。
- Suggested component test: mount 受控示例，触发 click/change/input 后断言 update payload 或可见状态。
- Suggested component-e2e: 打开真实 story，执行 fill/click/select/keyboard，断言 UI 状态变化。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### InputNumber

- Vuact manifest entry: cases=smoke, model, event; configSource=manual
- Upstream source: components/input-number/index.tsx
- Upstream tests: components/input-number/__tests__/index.test.tsx, components/input-number/__tests__/demo.test.tsx, components/input-number/__tests__/a11y.test.ts, components/input-number/__tests__/addon.test.tsx, components/input-number/__tests__/demo-extend.test.ts, components/input-number/__tests__/demo-semantic.test.tsx
- Upstream demos: components/input-number/demo/basic.tsx, components/input-number/demo/basic.md, components/input-number/demo/size.tsx, components/input-number/demo/size.md, components/input-number/demo/disabled.tsx, components/input-number/demo/disabled.md
- Upstream docs: components/input-number/index.en-US.md, components/input-number/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: Vue wrapper 已推断 model/update 语义；存在事件回调 case；表单/受控输入交互
- Suggested manual story: 选择 basic/size/status 或 form 相关 demo，展示受控值与用户输入。
- Suggested component test: mount 受控示例，触发 click/change/input 后断言 update payload 或可见状态。
- Suggested component-e2e: 打开真实 story，执行 fill/click/select/keyboard，断言 UI 状态变化。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Layout

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/layout/index.tsx, components/layout/Sider.tsx, components/layout/context.ts, components/layout/layout.tsx
- Upstream tests: components/layout/__tests__/index.test.tsx, components/layout/__tests__/demo.test.ts, components/layout/__tests__/a11y.test.ts, components/layout/__tests__/demo-extend.test.ts, components/layout/__tests__/dynamic-breakpoint.test.tsx, components/layout/__tests__/image.test.ts
- Upstream demos: components/layout/demo/basic.tsx, components/layout/demo/basic.md, components/layout/demo/custom-trigger-debug.md, components/layout/demo/custom-trigger-debug.tsx, components/layout/demo/custom-trigger.md, components/layout/demo/custom-trigger.tsx
- Upstream docs: components/layout/index.en-US.md, components/layout/index.zh-CN.md
- Related components: Layout.Header, Layout.Footer, Layout.Sider, Layout.Content
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 布局/容器展示语义
- Suggested manual story: 选择 basic/align/size 或 grid 类 demo，展示布局效果和 children。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开真实 story，断言核心内容可见且没有 sb-show-errordisplay。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### List

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/list/index.tsx, components/list/Item.tsx, components/list/context.ts
- Upstream tests: components/list/__tests__/index.test.tsx, components/list/__tests__/demo.test.ts, components/list/__tests__/a11y.test.ts, components/list/__tests__/Item.test.tsx, components/list/__tests__/demo-extend.test.ts, components/list/__tests__/demo-semantic.test.tsx
- Upstream demos: components/list/demo/basic.tsx, components/list/demo/basic.md, components/list/demo/drag-sorting-handler.md, components/list/demo/drag-sorting-handler.tsx, components/list/demo/drag-sorting.md, components/list/demo/drag-sorting.tsx
- Upstream docs: components/list/index.en-US.md, components/list/index.zh-CN.md
- Related components: List.Item, List.Item.Meta
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 静态展示或 children/slot 展示语义
- Suggested manual story: 选择 basic demo，展示真实文本、children 或核心视觉状态。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开真实 story，断言核心内容可见且没有 sb-show-errordisplay。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Masonry

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/masonry/index.tsx, components/masonry/Masonry.tsx, components/masonry/MasonryItem.tsx
- Upstream tests: components/masonry/__tests__/index.test.tsx, components/masonry/__tests__/demo.test.ts, components/masonry/__tests__/demo-extend.test.ts, components/masonry/__tests__/demo-semantic.test.tsx, components/masonry/__tests__/semantic.test.tsx
- Upstream demos: components/masonry/demo/basic.tsx, components/masonry/demo/basic.md, components/masonry/demo/dynamic.md, components/masonry/demo/dynamic.tsx, components/masonry/demo/fresh.md, components/masonry/demo/fresh.tsx
- Upstream docs: components/masonry/index.en-US.md, components/masonry/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 静态展示或 children/slot 展示语义
- Suggested manual story: 选择 basic demo，展示真实文本、children 或核心视觉状态。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开真实 story，断言核心内容可见且没有 sb-show-errordisplay。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Mentions

- Vuact manifest entry: cases=smoke, model, event; configSource=manual
- Upstream source: components/mentions/index.tsx
- Upstream tests: components/mentions/__tests__/index.test.tsx, components/mentions/__tests__/demo.test.tsx, components/mentions/__tests__/a11y.test.ts, components/mentions/__tests__/demo-extend.test.ts, components/mentions/__tests__/demo-semantic.test.tsx, components/mentions/__tests__/image.test.ts
- Upstream demos: components/mentions/demo/basic.tsx, components/mentions/demo/basic.md, components/mentions/demo/size.tsx, components/mentions/demo/size.md, components/mentions/demo/allowClear.md, components/mentions/demo/allowClear.tsx
- Upstream docs: components/mentions/index.en-US.md, components/mentions/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: Vue wrapper 已推断 model/update 语义；存在事件回调 case；表单/受控输入交互
- Suggested manual story: 选择 basic/size/status 或 form 相关 demo，展示受控值与用户输入。
- Suggested component test: mount 受控示例，触发 click/change/input 后断言 update payload 或可见状态。
- Suggested component-e2e: 打开真实 story，执行 fill/click/select/keyboard，断言 UI 状态变化。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Menu

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/menu/index.tsx, components/menu/MenuContext.tsx, components/menu/MenuDivider.tsx, components/menu/MenuItem.tsx, components/menu/OverrideContext.tsx, components/menu/SubMenu.tsx
- Upstream tests: components/menu/__tests__/index.test.tsx, components/menu/__tests__/demo.test.tsx, components/menu/__tests__/a11y.test.ts, components/menu/__tests__/cached-context.test.tsx, components/menu/__tests__/demo-extend.test.ts, components/menu/__tests__/demo-semantic.test.tsx
- Upstream demos: components/menu/demo/collapsed-icon-debug.md, components/menu/demo/collapsed-icon-debug.tsx, components/menu/demo/custom-popup-render.md, components/menu/demo/custom-popup-render.tsx, components/menu/demo/extra-collapsed-debug.md, components/menu/demo/extra-collapsed-debug.tsx
- Upstream docs: components/menu/index.en-US.md, components/menu/index.zh-CN.md
- Related components: Menu.Item, Menu.SubMenu, Menu.ItemGroup, Menu.Divider
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 静态展示或 children/slot 展示语义
- Suggested manual story: 选择 basic demo，展示真实文本、children 或核心视觉状态。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开真实 story，断言核心内容可见且没有 sb-show-errordisplay。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Modal

- Vuact manifest entry: cases=smoke, model, event; configSource=mixed
- Upstream source: components/modal/index.tsx, components/modal/Modal.tsx, components/modal/ConfirmDialog.tsx, components/modal/PurePanel.tsx, components/modal/confirm.tsx, components/modal/context.ts
- Upstream tests: components/modal/__tests__/demo.test.tsx, components/modal/__tests__/a11y.test.ts, components/modal/__tests__/Modal.test.tsx, components/modal/__tests__/confirm.test.tsx, components/modal/__tests__/demo-extend.test.ts, components/modal/__tests__/demo-semantic.test.tsx
- Upstream demos: components/modal/demo/basic.tsx, components/modal/demo/basic.md, components/modal/demo/async.md, components/modal/demo/async.tsx, components/modal/demo/button-props.md, components/modal/demo/button-props.tsx
- Upstream docs: components/modal/index.en-US.md, components/modal/index.zh-CN.md
- Related components: Modal.confirm/info/success/error/warning, Modal.useModal
- Required provider/context: AntD CSS-in-JS runtime 与 theme token；portal、motion、popup container 与浏览器布局 API
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: Vue wrapper 已推断 model/update 语义；存在事件回调 case；弹层 open/close 或 hover/click 交互
- Suggested manual story: 复用 basic demo，覆盖 open、onOk、onCancel 与内容 slot。
- Suggested component test: mount 打开状态，断言弹层/trigger 内容存在；关闭动作若受 runtime 限制则记录 known diff。
- Suggested component-e2e: 打开真实 Storybook story，执行 click/hover/Escape/outside click，断言 portal 内容出现或消失。
- Evidence confidence: high
- Notes: review case Modal:review:1: Modal 使用 onCancel 表达关闭意图，不是标准 open/onOpenChange 受控回调。

### Pagination

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/pagination/index.tsx, components/pagination/Pagination.tsx, components/pagination/useShowSizeChanger.ts
- Upstream tests: components/pagination/__tests__/index.test.tsx, components/pagination/__tests__/demo.test.ts, components/pagination/__tests__/a11y.test.ts, components/pagination/__tests__/demo-extend.test.ts, components/pagination/__tests__/demo-semantic.test.tsx, components/pagination/__tests__/image.test.ts
- Upstream demos: components/pagination/demo/basic.tsx, components/pagination/demo/basic.md, components/pagination/demo/align.tsx, components/pagination/demo/all.md, components/pagination/demo/all.tsx, components/pagination/demo/changer.md
- Upstream docs: components/pagination/index.en-US.md, components/pagination/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 静态展示或 children/slot 展示语义
- Suggested manual story: 选择 basic demo，展示真实文本、children 或核心视觉状态。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开真实 story，断言核心内容可见且没有 sb-show-errordisplay。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Popconfirm

- Vuact manifest entry: cases=smoke, model, event; configSource=manual
- Upstream source: components/popconfirm/index.tsx, components/popconfirm/PurePanel.tsx
- Upstream tests: components/popconfirm/__tests__/index.test.tsx, components/popconfirm/__tests__/demo.test.tsx, components/popconfirm/__tests__/a11y.test.ts, components/popconfirm/__tests__/demo-extend.test.ts, components/popconfirm/__tests__/demo-semantic.test.tsx, components/popconfirm/__tests__/image.test.ts
- Upstream demos: components/popconfirm/demo/basic.tsx, components/popconfirm/demo/basic.md, components/popconfirm/demo/async.md, components/popconfirm/demo/async.tsx, components/popconfirm/demo/dynamic-trigger.md, components/popconfirm/demo/dynamic-trigger.tsx
- Upstream docs: components/popconfirm/index.en-US.md, components/popconfirm/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token；portal、motion、popup container 与浏览器布局 API
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: Vue wrapper 已推断 model/update 语义；存在事件回调 case；弹层 open/close 或 hover/click 交互
- Suggested manual story: 选择 basic/open 相关 demo，保证弹层内容默认可见且可关闭。
- Suggested component test: mount 打开状态，断言弹层/trigger 内容存在；关闭动作若受 runtime 限制则记录 known diff。
- Suggested component-e2e: 打开真实 Storybook story，执行 click/hover/Escape/outside click，断言 portal 内容出现或消失。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Popover

- Vuact manifest entry: cases=smoke, model, event; configSource=manual
- Upstream source: components/popover/index.tsx, components/popover/PurePanel.tsx
- Upstream tests: components/popover/__tests__/index.test.tsx, components/popover/__tests__/demo.test.tsx, components/popover/__tests__/a11y.test.ts, components/popover/__tests__/demo-extend.test.ts, components/popover/__tests__/demo-semantic.test.tsx, components/popover/__tests__/image.test.ts
- Upstream demos: components/popover/demo/basic.tsx, components/popover/demo/basic.md, components/popover/demo/arrow-point-at-center.md, components/popover/demo/arrow-point-at-center.tsx, components/popover/demo/arrow.md, components/popover/demo/arrow.tsx
- Upstream docs: components/popover/index.en-US.md, components/popover/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token；portal、motion、popup container 与浏览器布局 API
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: Vue wrapper 已推断 model/update 语义；存在事件回调 case；弹层 open/close 或 hover/click 交互
- Suggested manual story: 选择 basic/open 相关 demo，保证弹层内容默认可见且可关闭。
- Suggested component test: mount 打开状态，断言弹层/trigger 内容存在；关闭动作若受 runtime 限制则记录 known diff。
- Suggested component-e2e: 打开真实 Storybook story，执行 click/hover/Escape/outside click，断言 portal 内容出现或消失。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Progress

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/progress/index.tsx, components/progress/Circle.tsx, components/progress/Line.tsx, components/progress/Steps.tsx, components/progress/progress.tsx, components/progress/utils.ts
- Upstream tests: components/progress/__tests__/index.test.tsx, components/progress/__tests__/demo.test.ts, components/progress/__tests__/a11y.test.ts, components/progress/__tests__/demo-extend.test.ts, components/progress/__tests__/demo-semantic.test.tsx, components/progress/__tests__/image.test.ts
- Upstream demos: components/progress/demo/size.tsx, components/progress/demo/size.md, components/progress/demo/circle-micro.md, components/progress/demo/circle-micro.tsx, components/progress/demo/circle-mini.md, components/progress/demo/circle-mini.tsx
- Upstream docs: components/progress/index.en-US.md, components/progress/index.zh-CN.md
- Related components: Line, Circle, Steps
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 静态展示或 children/slot 展示语义
- Suggested manual story: 选择 basic demo，展示真实文本、children 或核心视觉状态。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开真实 story，断言核心内容可见且没有 sb-show-errordisplay。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### QRCode

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/qr-code/index.tsx, components/qr-code/QrcodeStatus.tsx, components/qr-code/interface.ts
- Upstream tests: components/qr-code/__tests__/index.test.tsx, components/qr-code/__tests__/demo.test.ts, components/qr-code/__tests__/a11y.test.ts, components/qr-code/__tests__/demo-extend.test.ts, components/qr-code/__tests__/demo-semantic.test.tsx, components/qr-code/__tests__/image.test.ts
- Upstream demos: components/qr-code/demo/Popover.md, components/qr-code/demo/Popover.tsx, components/qr-code/demo/base.md, components/qr-code/demo/base.tsx, components/qr-code/demo/customColor.md, components/qr-code/demo/customColor.tsx
- Upstream docs: components/qr-code/index.en-US.md, components/qr-code/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 静态展示或 children/slot 展示语义
- Suggested manual story: 选择 basic demo，展示真实文本、children 或核心视觉状态。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开真实 story，断言核心内容可见且没有 sb-show-errordisplay。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Radio

- Vuact manifest entry: cases=smoke, model, event; configSource=manual
- Upstream source: components/radio/index.tsx, components/radio/context.ts, components/radio/group.tsx, components/radio/interface.ts, components/radio/radio.tsx, components/radio/radioButton.tsx
- Upstream tests: components/radio/__tests__/demo.test.tsx, components/radio/__tests__/a11y.test.ts, components/radio/__tests__/demo-extend.test.ts, components/radio/__tests__/demo-semantic.test.tsx, components/radio/__tests__/group.test.tsx, components/radio/__tests__/image.test.ts
- Upstream demos: components/radio/demo/basic.tsx, components/radio/demo/basic.md, components/radio/demo/size.tsx, components/radio/demo/size.md, components/radio/demo/disabled.tsx, components/radio/demo/disabled.md
- Upstream docs: components/radio/index.en-US.md, components/radio/index.zh-CN.md
- Related components: Radio.Group, Radio.Button
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: Vue wrapper 已推断 model/update 语义；存在事件回调 case；表单/受控输入交互
- Suggested manual story: 选择 basic/size/status 或 form 相关 demo，展示受控值与用户输入。
- Suggested component test: mount 受控示例，触发 click/change/input 后断言 update payload 或可见状态。
- Suggested component-e2e: 打开真实 story，执行 fill/click/select/keyboard，断言 UI 状态变化。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Rate

- Vuact manifest entry: cases=smoke, model, event; configSource=manual
- Upstream source: components/rate/index.tsx
- Upstream tests: components/rate/__tests__/index.test.tsx, components/rate/__tests__/demo.test.ts, components/rate/__tests__/a11y.test.ts, components/rate/__tests__/demo-extend.test.ts, components/rate/__tests__/image.test.ts
- Upstream demos: components/rate/demo/basic.tsx, components/rate/demo/basic.md, components/rate/demo/size.tsx, components/rate/demo/size.md, components/rate/demo/disabled.tsx, components/rate/demo/disabled.md
- Upstream docs: components/rate/index.en-US.md, components/rate/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: Vue wrapper 已推断 model/update 语义；存在事件回调 case；表单/受控输入交互
- Suggested manual story: 选择 basic/size/status 或 form 相关 demo，展示受控值与用户输入。
- Suggested component test: mount 受控示例，触发 click/change/input 后断言 update payload 或可见状态。
- Suggested component-e2e: 打开真实 story，执行 fill/click/select/keyboard，断言 UI 状态变化。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Result

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/result/index.tsx, components/result/noFound.tsx, components/result/serverError.tsx, components/result/unauthorized.tsx
- Upstream tests: components/result/__tests__/index.test.tsx, components/result/__tests__/demo.test.ts, components/result/__tests__/a11y.test.ts, components/result/__tests__/demo-extend.test.ts, components/result/__tests__/demo-semantic.test.tsx, components/result/__tests__/image.test.ts
- Upstream demos: components/result/demo/403.md, components/result/demo/403.tsx, components/result/demo/404.md, components/result/demo/404.tsx, components/result/demo/500.md, components/result/demo/500.tsx
- Upstream docs: components/result/index.en-US.md, components/result/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 静态展示或 children/slot 展示语义
- Suggested manual story: 选择 basic demo，展示真实文本、children 或核心视觉状态。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开真实 story，断言核心内容可见且没有 sb-show-errordisplay。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Row

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/row/index.tsx
- Upstream tests: components/grid/__tests__/index.test.tsx, components/grid/__tests__/demo.test.ts, components/grid/__tests__/a11y.test.ts, components/grid/__tests__/cached-row-context.test.tsx, components/grid/__tests__/demo-extend.test.ts, components/grid/__tests__/gap.test.tsx
- Upstream demos: components/grid/demo/basic.tsx, components/grid/demo/basic.md, components/grid/demo/flex-align.md, components/grid/demo/flex-align.tsx, components/grid/demo/flex-order.md, components/grid/demo/flex-order.tsx
- Upstream docs: components/grid/index.en-US.md, components/grid/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 布局/容器展示语义
- Suggested manual story: 选择 basic/align/size 或 grid 类 demo，展示布局效果和 children。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开真实 story，断言核心内容可见且没有 sb-show-errordisplay。
- Evidence confidence: medium
- Notes: 证据主要来自相关目录或部分路径，补真实测试前建议再打开上游文件确认细节。

### Segmented

- Vuact manifest entry: cases=smoke, model, event; configSource=manual
- Upstream source: components/segmented/index.tsx
- Upstream tests: components/segmented/__tests__/index.test.tsx, components/segmented/__tests__/demo.test.ts, components/segmented/__tests__/a11y.test.ts, components/segmented/__tests__/demo-extend.test.ts, components/segmented/__tests__/demo-semantic.test.tsx, components/segmented/__tests__/image.test.ts
- Upstream demos: components/segmented/demo/basic.tsx, components/segmented/demo/basic.md, components/segmented/demo/size.tsx, components/segmented/demo/size.md, components/segmented/demo/disabled.tsx, components/segmented/demo/disabled.md
- Upstream docs: components/segmented/index.en-US.md, components/segmented/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: Vue wrapper 已推断 model/update 语义；存在事件回调 case；表单/受控输入交互
- Suggested manual story: 选择 basic/size/status 或 form 相关 demo，展示受控值与用户输入。
- Suggested component test: mount 受控示例，触发 click/change/input 后断言 update payload 或可见状态。
- Suggested component-e2e: 打开真实 story，执行 fill/click/select/keyboard，断言 UI 状态变化。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Select

- Vuact manifest entry: cases=smoke, model, event; configSource=manual
- Upstream source: components/select/index.tsx, components/select/mergedBuiltinPlacements.ts, components/select/useIcons.tsx, components/select/usePopupRender.tsx, components/select/useShowArrow.ts
- Upstream tests: components/select/__tests__/index.test.tsx, components/select/__tests__/demo.test.tsx, components/select/__tests__/a11y.test.ts, components/select/__tests__/demo-extend.test.ts, components/select/__tests__/demo-semantic.test.tsx, components/select/__tests__/image.test.ts
- Upstream demos: components/select/demo/basic.tsx, components/select/demo/basic.md, components/select/demo/size.tsx, components/select/demo/size.md, components/select/demo/automatic-tokenization.md, components/select/demo/automatic-tokenization.tsx
- Upstream docs: components/select/index.en-US.md, components/select/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token；portal、motion、popup container 与浏览器布局 API
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: Vue wrapper 已推断 model/update 语义；存在事件回调 case；表单/受控输入交互；弹层 open/close 或 hover/click 交互
- Suggested manual story: 选择 basic/open 相关 demo，保证弹层内容默认可见且可关闭。
- Suggested component test: mount 受控示例，触发 click/change/input 后断言 update payload 或可见状态。
- Suggested component-e2e: 打开真实 Storybook story，执行 click/hover/Escape/outside click，断言 portal 内容出现或消失。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Skeleton

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/skeleton/index.tsx, components/skeleton/Skeleton.tsx, components/skeleton/Avatar.tsx, components/skeleton/Button.tsx, components/skeleton/Element.tsx, components/skeleton/Image.tsx
- Upstream tests: components/skeleton/__tests__/index.test.tsx, components/skeleton/__tests__/demo.test.tsx, components/skeleton/__tests__/a11y.test.ts, components/skeleton/__tests__/demo-extend.test.ts, components/skeleton/__tests__/demo-semantic.test.tsx, components/skeleton/__tests__/image.test.ts
- Upstream demos: components/skeleton/demo/basic.tsx, components/skeleton/demo/basic.md, components/skeleton/demo/active.md, components/skeleton/demo/active.tsx, components/skeleton/demo/children.md, components/skeleton/demo/children.tsx
- Upstream docs: components/skeleton/index.en-US.md, components/skeleton/index.zh-CN.md
- Related components: Skeleton.Button, Skeleton.Avatar, Skeleton.Input, Skeleton.Image, Skeleton.Node
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 静态展示或 children/slot 展示语义
- Suggested manual story: 选择 basic demo，展示真实文本、children 或核心视觉状态。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开真实 story，断言核心内容可见且没有 sb-show-errordisplay。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Slider

- Vuact manifest entry: cases=smoke, model, event; configSource=manual
- Upstream source: components/slider/index.tsx, components/slider/Context.ts, components/slider/SliderTooltip.tsx, components/slider/useRafLock.ts
- Upstream tests: components/slider/__tests__/index.test.tsx, components/slider/__tests__/demo.test.ts, components/slider/__tests__/a11y.test.ts, components/slider/__tests__/SliderTooltip.test.tsx, components/slider/__tests__/demo-extend.test.ts, components/slider/__tests__/demo-semantic.test.tsx
- Upstream demos: components/slider/demo/basic.tsx, components/slider/demo/basic.md, components/slider/demo/draggableTrack.md, components/slider/demo/draggableTrack.tsx, components/slider/demo/editable.md, components/slider/demo/editable.tsx
- Upstream docs: components/slider/index.en-US.md, components/slider/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: Vue wrapper 已推断 model/update 语义；存在事件回调 case；表单/受控输入交互
- Suggested manual story: 选择 basic/size/status 或 form 相关 demo，展示受控值与用户输入。
- Suggested component test: mount 受控示例，触发 click/change/input 后断言 update payload 或可见状态。
- Suggested component-e2e: 打开真实 story，执行 fill/click/select/keyboard，断言 UI 状态变化。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Space

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/space/index.tsx, components/space/Addon.tsx, components/space/Compact.tsx, components/space/Item.tsx, components/space/context.ts
- Upstream tests: components/space/__tests__/index.test.tsx, components/space/__tests__/demo.test.tsx, components/space/__tests__/a11y.test.ts, components/space/__tests__/demo-extend.test.ts, components/space/__tests__/demo-semantic.test.tsx, components/space/__tests__/gap.test.tsx
- Upstream demos: components/space/demo/size.tsx, components/space/demo/size.md, components/space/demo/align.md, components/space/demo/align.tsx, components/space/demo/base.md, components/space/demo/base.tsx
- Upstream docs: components/space/index.en-US.md, components/space/index.zh-CN.md
- Related components: Space.Compact
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 布局/容器展示语义
- Suggested manual story: 选择 basic/align/size 或 grid 类 demo，展示布局效果和 children。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开真实 story，断言核心内容可见且没有 sb-show-errordisplay。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Spin

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/spin/index.tsx, components/spin/usePercent.ts
- Upstream tests: components/spin/__tests__/index.test.tsx, components/spin/__tests__/demo.test.ts, components/spin/__tests__/a11y.test.ts, components/spin/__tests__/delay.test.tsx, components/spin/__tests__/demo-extend.test.ts, components/spin/__tests__/demo-semantic.test.tsx
- Upstream demos: components/spin/demo/basic.tsx, components/spin/demo/basic.md, components/spin/demo/size.tsx, components/spin/demo/size.md, components/spin/demo/custom-indicator.md, components/spin/demo/custom-indicator.tsx
- Upstream docs: components/spin/index.en-US.md, components/spin/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 静态展示或 children/slot 展示语义
- Suggested manual story: 选择 basic demo，展示真实文本、children 或核心视觉状态。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开真实 story，断言核心内容可见且没有 sb-show-errordisplay。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Splitter

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/splitter/index.tsx, components/splitter/Splitter.tsx, components/splitter/Panel.tsx, components/splitter/SplitBar.tsx, components/splitter/interface.ts
- Upstream tests: components/splitter/__tests__/index.test.tsx, components/splitter/__tests__/demo.test.ts, components/splitter/__tests__/a11y.test.ts, components/splitter/__tests__/demo-extend.test.ts, components/splitter/__tests__/demo-semantic.test.tsx, components/splitter/__tests__/image.test.ts
- Upstream demos: components/splitter/demo/size.tsx, components/splitter/demo/size.md, components/splitter/demo/collapsible.md, components/splitter/demo/collapsible.tsx, components/splitter/demo/collapsibleIcon.md, components/splitter/demo/collapsibleIcon.tsx
- Upstream docs: components/splitter/index.en-US.md, components/splitter/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 布局/容器展示语义
- Suggested manual story: 选择 basic/align/size 或 grid 类 demo，展示布局效果和 children。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开真实 story，断言核心内容可见且没有 sb-show-errordisplay。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Statistic

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/statistic/index.tsx, components/statistic/Statistic.tsx, components/statistic/Countdown.tsx, components/statistic/Number.tsx, components/statistic/Timer.tsx, components/statistic/utils.ts
- Upstream tests: components/statistic/__tests__/index.test.tsx, components/statistic/__tests__/demo.test.ts, components/statistic/__tests__/a11y.test.ts, components/statistic/__tests__/demo-extend.test.ts, components/statistic/__tests__/demo-semantic.test.tsx, components/statistic/__tests__/image.test.ts
- Upstream demos: components/statistic/demo/basic.tsx, components/statistic/demo/basic.md, components/statistic/demo/animated.md, components/statistic/demo/animated.tsx, components/statistic/demo/card.md, components/statistic/demo/card.tsx
- Upstream docs: components/statistic/index.en-US.md, components/statistic/index.zh-CN.md
- Related components: Statistic.Countdown, Statistic.Timer
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 静态展示或 children/slot 展示语义
- Suggested manual story: 选择 basic demo，展示真实文本、children 或核心视觉状态。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开真实 story，断言核心内容可见且没有 sb-show-errordisplay。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Steps

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/steps/index.tsx, components/steps/PanelArrow.tsx, components/steps/ProgressIcon.tsx, components/steps/context.ts
- Upstream tests: components/steps/__tests__/index.test.tsx, components/steps/__tests__/demo.test.ts, components/steps/__tests__/a11y.test.ts, components/steps/__tests__/demo-extend.test.ts, components/steps/__tests__/demo-semantic.test.tsx, components/steps/__tests__/image.test.ts
- Upstream demos: components/steps/demo/clickable.md, components/steps/demo/clickable.tsx, components/steps/demo/customized-progress-dot.md, components/steps/demo/customized-progress-dot.tsx, components/steps/demo/error.md, components/steps/demo/error.tsx
- Upstream docs: components/steps/index.en-US.md, components/steps/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 静态展示或 children/slot 展示语义
- Suggested manual story: 选择 basic demo，展示真实文本、children 或核心视觉状态。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开真实 story，断言核心内容可见且没有 sb-show-errordisplay。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Switch

- Vuact manifest entry: cases=smoke, model, event; configSource=manual
- Upstream source: components/switch/index.tsx
- Upstream tests: components/switch/__tests__/index.test.tsx, components/switch/__tests__/demo.test.ts, components/switch/__tests__/a11y.test.ts, components/switch/__tests__/demo-extend.test.ts, components/switch/__tests__/demo-semantic.test.tsx, components/switch/__tests__/image.test.ts
- Upstream demos: components/switch/demo/basic.tsx, components/switch/demo/basic.md, components/switch/demo/size.tsx, components/switch/demo/size.md, components/switch/demo/disabled.tsx, components/switch/demo/disabled.md
- Upstream docs: components/switch/index.en-US.md, components/switch/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: Vue wrapper 已推断 model/update 语义；存在事件回调 case；表单/受控输入交互
- Suggested manual story: 选择 basic/size/status 或 form 相关 demo，展示受控值与用户输入。
- Suggested component test: mount 受控示例，触发 click/change/input 后断言 update payload 或可见状态。
- Suggested component-e2e: 打开真实 story，执行 fill/click/select/keyboard，断言 UI 状态变化。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Table

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/table/index.tsx, components/table/Table.tsx, components/table/Column.ts, components/table/ColumnGroup.ts, components/table/ExpandIcon.tsx, components/table/InternalTable.tsx
- Upstream tests: components/table/__tests__/demo.test.ts, components/table/__tests__/a11y.test.ts, components/table/__tests__/Sorter.value.test.tsx, components/table/__tests__/Table.IE.test.tsx, components/table/__tests__/Table.expand.test.tsx, components/table/__tests__/Table.filter.test.tsx
- Upstream demos: components/table/demo/basic.tsx, components/table/demo/basic.md, components/table/demo/size.tsx, components/table/demo/size.md, components/table/demo/ajax.md, components/table/demo/ajax.tsx
- Upstream docs: components/table/index.en-US.md, components/table/index.zh-CN.md
- Related components: Table.Column, Table.ColumnGroup, ExpandIcon
- Required provider/context: AntD CSS-in-JS runtime 与 theme token；复杂数据源或日期/上传/树形状态
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 复杂数据或异步交互
- Suggested manual story: 优先复用 basic demo，展示 columns、dataSource、Tag/Space 组合。
- Suggested component test: mount basic 数据表，断言列标题、行文本和 Tag 内容。
- Suggested component-e2e: 打开复杂数据 story，断言关键行、选项、日期、上传或树节点可见。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Tabs

- Vuact manifest entry: cases=smoke, model, event; configSource=manual
- Upstream source: components/tabs/index.tsx, components/tabs/TabPane.ts
- Upstream tests: components/tabs/__tests__/index.test.tsx, components/tabs/__tests__/demo.test.ts, components/tabs/__tests__/a11y.test.ts, components/tabs/__tests__/animated.test.tsx, components/tabs/__tests__/demo-extend.test.ts, components/tabs/__tests__/demo-semantic.test.tsx
- Upstream demos: components/tabs/demo/basic.tsx, components/tabs/demo/basic.md, components/tabs/demo/size.tsx, components/tabs/demo/size.md, components/tabs/demo/disabled.tsx, components/tabs/demo/disabled.md
- Upstream docs: components/tabs/index.en-US.md, components/tabs/index.zh-CN.md
- Related components: Tabs.TabPane
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: Vue wrapper 已推断 model/update 语义；存在事件回调 case
- Suggested manual story: 选择 basic demo，展示真实文本、children 或核心视觉状态。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开真实 story，断言核心内容可见且没有 sb-show-errordisplay。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Tag

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/tag/index.tsx, components/tag/CheckableTag.tsx, components/tag/CheckableTagGroup.tsx
- Upstream tests: components/tag/__tests__/index.test.tsx, components/tag/__tests__/demo.test.tsx, components/tag/__tests__/a11y.test.ts, components/tag/__tests__/demo-extend.test.ts, components/tag/__tests__/demo-semantic.test.tsx, components/tag/__tests__/image.test.ts
- Upstream demos: components/tag/demo/basic.tsx, components/tag/demo/basic.md, components/tag/demo/disabled.tsx, components/tag/demo/disabled.md, components/tag/demo/animation.md, components/tag/demo/animation.tsx
- Upstream docs: components/tag/index.en-US.md, components/tag/index.zh-CN.md
- Related components: Tag.CheckableTag, Tag.CheckableTagGroup
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 静态展示或 children/slot 展示语义
- Suggested manual story: 选择 basic demo，展示真实文本、children 或核心视觉状态。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开真实 story，断言核心内容可见且没有 sb-show-errordisplay。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### TimePicker

- Vuact manifest entry: cases=smoke, model, event; configSource=manual
- Upstream source: components/time-picker/index.tsx
- Upstream tests: components/time-picker/__tests__/index.test.tsx, components/time-picker/__tests__/demo.test.tsx, components/time-picker/__tests__/a11y.test.ts, components/time-picker/__tests__/demo-extend.test.ts, components/time-picker/__tests__/demo-semantic.test.tsx, components/time-picker/__tests__/image.test.ts
- Upstream demos: components/time-picker/demo/basic.tsx, components/time-picker/demo/basic.md, components/time-picker/demo/size.tsx, components/time-picker/demo/size.md, components/time-picker/demo/disabled.tsx, components/time-picker/demo/disabled.md
- Upstream docs: components/time-picker/index.en-US.md, components/time-picker/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token；portal、motion、popup container 与浏览器布局 API；复杂数据源或日期/上传/树形状态
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: Vue wrapper 已推断 model/update 语义；存在事件回调 case；表单/受控输入交互；弹层 open/close 或 hover/click 交互；复杂数据或异步交互
- Suggested manual story: 选择 basic/open 相关 demo，保证弹层内容默认可见且可关闭。
- Suggested component test: mount 受控示例，触发 click/change/input 后断言 update payload 或可见状态。
- Suggested component-e2e: 打开真实 Storybook story，执行 click/hover/Escape/outside click，断言 portal 内容出现或消失。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Timeline

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/timeline/index.tsx, components/timeline/Timeline.tsx, components/timeline/useItems.tsx
- Upstream tests: components/timeline/__tests__/index.test.tsx, components/timeline/__tests__/demo.test.ts, components/timeline/__tests__/a11y.test.ts, components/timeline/__tests__/demo-extend.test.ts, components/timeline/__tests__/demo-semantic.test.tsx, components/timeline/__tests__/image.test.ts
- Upstream demos: components/timeline/demo/basic.tsx, components/timeline/demo/basic.md, components/timeline/demo/alternate.md, components/timeline/demo/alternate.tsx, components/timeline/demo/custom.md, components/timeline/demo/custom.tsx
- Upstream docs: components/timeline/index.en-US.md, components/timeline/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 静态展示或 children/slot 展示语义
- Suggested manual story: 选择 basic demo，展示真实文本、children 或核心视觉状态。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开真实 story，断言核心内容可见且没有 sb-show-errordisplay。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Tooltip

- Vuact manifest entry: cases=smoke, model, event; configSource=manual
- Upstream source: components/tooltip/index.tsx, components/tooltip/PurePanel.tsx, components/tooltip/util.ts
- Upstream tests: components/tooltip/__tests__/demo.test.tsx, components/tooltip/__tests__/a11y.test.ts, components/tooltip/__tests__/demo-extend.test.ts, components/tooltip/__tests__/demo-semantic.test.tsx, components/tooltip/__tests__/image.test.ts, components/tooltip/__tests__/semantic.test.tsx
- Upstream demos: components/tooltip/demo/basic.tsx, components/tooltip/demo/basic.md, components/tooltip/demo/disabled.tsx, components/tooltip/demo/disabled.md, components/tooltip/demo/arrow-point-at-center.tsx, components/tooltip/demo/arrow.md
- Upstream docs: components/tooltip/index.en-US.md, components/tooltip/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token；portal、motion、popup container 与浏览器布局 API
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: Vue wrapper 已推断 model/update 语义；存在事件回调 case；弹层 open/close 或 hover/click 交互
- Suggested manual story: 选择 basic/open 相关 demo，保证弹层内容默认可见且可关闭。
- Suggested component test: mount 打开状态，断言弹层/trigger 内容存在；关闭动作若受 runtime 限制则记录 known diff。
- Suggested component-e2e: 打开真实 Storybook story，执行 click/hover/Escape/outside click，断言 portal 内容出现或消失。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Tour

- Vuact manifest entry: cases=smoke, model, event; configSource=manual
- Upstream source: components/tour/index.tsx, components/tour/PurePanel.tsx, components/tour/interface.ts, components/tour/panelRender.tsx
- Upstream tests: components/tour/__tests__/index.test.tsx, components/tour/__tests__/demo.test.tsx, components/tour/__tests__/a11y.test.ts, components/tour/__tests__/demo-extend.test.ts, components/tour/__tests__/demo-semantic.test.tsx, components/tour/__tests__/image.test.ts
- Upstream demos: components/tour/demo/basic.tsx, components/tour/demo/basic.md, components/tour/demo/actions-render.md, components/tour/demo/actions-render.tsx, components/tour/demo/gap.md, components/tour/demo/gap.tsx
- Upstream docs: components/tour/index.en-US.md, components/tour/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token；portal、motion、popup container 与浏览器布局 API
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: Vue wrapper 已推断 model/update 语义；存在事件回调 case；弹层 open/close 或 hover/click 交互
- Suggested manual story: 选择 basic/open 相关 demo，保证弹层内容默认可见且可关闭。
- Suggested component test: mount 打开状态，断言弹层/trigger 内容存在；关闭动作若受 runtime 限制则记录 known diff。
- Suggested component-e2e: 打开真实 Storybook story，执行 click/hover/Escape/outside click，断言 portal 内容出现或消失。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Transfer

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/transfer/index.tsx, components/transfer/Actions.tsx, components/transfer/ListBody.tsx, components/transfer/ListItem.tsx, components/transfer/Section.tsx, components/transfer/interface.ts
- Upstream tests: components/transfer/__tests__/index.test.tsx, components/transfer/__tests__/demo.test.ts, components/transfer/__tests__/a11y.test.ts, components/transfer/__tests__/actions.test.tsx, components/transfer/__tests__/customize.test.tsx, components/transfer/__tests__/demo-extend.test.ts
- Upstream demos: components/transfer/demo/basic.tsx, components/transfer/demo/basic.md, components/transfer/demo/actions.md, components/transfer/demo/actions.tsx, components/transfer/demo/advanced.md, components/transfer/demo/advanced.tsx
- Upstream docs: components/transfer/index.en-US.md, components/transfer/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token；复杂数据源或日期/上传/树形状态
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 表单/受控输入交互；复杂数据或异步交互
- Suggested manual story: 选择 basic/size/status 或 form 相关 demo，展示受控值与用户输入。
- Suggested component test: mount 受控示例，触发 click/change/input 后断言 update payload 或可见状态。
- Suggested component-e2e: 打开真实 story，执行 fill/click/select/keyboard，断言 UI 状态变化。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Tree

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/tree/index.tsx, components/tree/Tree.tsx, components/tree/DirectoryTree.tsx
- Upstream tests: components/tree/__tests__/index.test.tsx, components/tree/__tests__/demo.test.ts, components/tree/__tests__/a11y.test.ts, components/tree/__tests__/checkable-align-debug.test.tsx, components/tree/__tests__/demo-extend.test.ts, components/tree/__tests__/demo-semantic.test.tsx
- Upstream demos: components/tree/demo/basic.tsx, components/tree/demo/basic.md, components/tree/demo/basic-controlled.md, components/tree/demo/basic-controlled.tsx, components/tree/demo/big-data.md, components/tree/demo/big-data.tsx
- Upstream docs: components/tree/index.en-US.md, components/tree/index.zh-CN.md
- Related components: Tree.DirectoryTree
- Required provider/context: AntD CSS-in-JS runtime 与 theme token；复杂数据源或日期/上传/树形状态
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 复杂数据或异步交互
- Suggested manual story: 选择 basic demo，展示真实文本、children 或核心视觉状态。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开复杂数据 story，断言关键行、选项、日期、上传或树节点可见。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### TreeSelect

- Vuact manifest entry: cases=smoke, model, event; configSource=manual
- Upstream source: components/tree-select/index.tsx
- Upstream tests: components/tree-select/__tests__/index.test.tsx, components/tree-select/__tests__/demo.test.tsx, components/tree-select/__tests__/a11y.test.ts, components/tree-select/__tests__/demo-extend.test.ts, components/tree-select/__tests__/demo-semantic.test.tsx, components/tree-select/__tests__/image.test.ts
- Upstream demos: components/tree-select/demo/basic.tsx, components/tree-select/demo/basic.md, components/tree-select/demo/async.md, components/tree-select/demo/async.tsx, components/tree-select/demo/checkable.md, components/tree-select/demo/checkable.tsx
- Upstream docs: components/tree-select/index.en-US.md, components/tree-select/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token；portal、motion、popup container 与浏览器布局 API；复杂数据源或日期/上传/树形状态
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: Vue wrapper 已推断 model/update 语义；存在事件回调 case；表单/受控输入交互；弹层 open/close 或 hover/click 交互；复杂数据或异步交互
- Suggested manual story: 选择 basic/open 相关 demo，保证弹层内容默认可见且可关闭。
- Suggested component test: mount 受控示例，触发 click/change/input 后断言 update payload 或可见状态。
- Suggested component-e2e: 打开真实 Storybook story，执行 click/hover/Escape/outside click，断言 portal 内容出现或消失。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Typography

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/typography/index.tsx, components/typography/Typography.tsx, components/typography/Editable.tsx, components/typography/Link.tsx, components/typography/Paragraph.tsx, components/typography/Text.tsx
- Upstream tests: components/typography/__tests__/index.test.tsx, components/typography/__tests__/demo.test.tsx, components/typography/__tests__/a11y.test.ts, components/typography/__tests__/copy.test.tsx, components/typography/__tests__/demo-extend.test.ts, components/typography/__tests__/demo-semantic.test.tsx
- Upstream demos: components/typography/demo/basic.tsx, components/typography/demo/basic.md, components/typography/demo/componentToken-debug.md, components/typography/demo/componentToken-debug.tsx, components/typography/demo/copyable.md, components/typography/demo/copyable.tsx
- Upstream docs: components/typography/index.en-US.md, components/typography/index.zh-CN.md
- Related components: Typography.Title, Typography.Text, Typography.Paragraph, Typography.Link
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 静态展示或 children/slot 展示语义
- Suggested manual story: 选择 basic demo，展示真实文本、children 或核心视觉状态。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开真实 story，断言核心内容可见且没有 sb-show-errordisplay。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Upload

- Vuact manifest entry: cases=smoke, model, event; configSource=manual
- Upstream source: components/upload/index.tsx, components/upload/Upload.tsx, components/upload/Dragger.tsx, components/upload/interface.ts, components/upload/utils.ts
- Upstream tests: components/upload/__tests__/demo.test.ts, components/upload/__tests__/a11y.test.ts, components/upload/__tests__/demo-extend.test.ts, components/upload/__tests__/demo-semantic.test.tsx, components/upload/__tests__/dragger.test.tsx, components/upload/__tests__/image.test.ts
- Upstream demos: components/upload/demo/basic.tsx, components/upload/demo/basic.md, components/upload/demo/avatar.md, components/upload/demo/avatar.tsx, components/upload/demo/crop-image.md, components/upload/demo/crop-image.tsx
- Upstream docs: components/upload/index.en-US.md, components/upload/index.zh-CN.md
- Related components: Upload.Dragger
- Required provider/context: AntD CSS-in-JS runtime 与 theme token；复杂数据源或日期/上传/树形状态
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: Vue wrapper 已推断 model/update 语义；存在事件回调 case；表单/受控输入交互；复杂数据或异步交互
- Suggested manual story: 选择 basic/size/status 或 form 相关 demo，展示受控值与用户输入。
- Suggested component test: mount 受控示例，触发 click/change/input 后断言 update payload 或可见状态。
- Suggested component-e2e: 打开真实 story，执行 fill/click/select/keyboard，断言 UI 状态变化。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

### Watermark

- Vuact manifest entry: cases=smoke; configSource=none
- Upstream source: components/watermark/index.tsx, components/watermark/context.ts, components/watermark/useClips.ts, components/watermark/useRafDebounce.ts, components/watermark/useSingletonCache.ts, components/watermark/useWatermark.ts
- Upstream tests: components/watermark/__tests__/index.test.tsx, components/watermark/__tests__/demo.test.ts, components/watermark/__tests__/a11y.test.ts, components/watermark/__tests__/demo-extend.test.ts
- Upstream demos: components/watermark/demo/basic.tsx, components/watermark/demo/basic.md, components/watermark/demo/custom.md, components/watermark/demo/custom.tsx, components/watermark/demo/debug.tsx, components/watermark/demo/image.md
- Upstream docs: components/watermark/index.en-US.md, components/watermark/index.zh-CN.md
- Related components: 无显式 namespace 子组件
- Required provider/context: AntD CSS-in-JS runtime 与 theme token
- Required props: 参考 docs API 与 basic demo；生成测试时优先补齐 children、items、options、dataSource、columns、open/value 等必需输入。
- Interaction model: 静态展示或 children/slot 展示语义
- Suggested manual story: 选择 basic demo，展示真实文本、children 或核心视觉状态。
- Suggested component test: mount basic 示例，断言核心文本、role、class 或 slot 内容。
- Suggested component-e2e: 打开真实 story，断言核心内容可见且没有 sb-show-errordisplay。
- Evidence confidence: high
- Notes: 证据路径已定位，可作为后续真实 stories/tests/e2e 的优先依据。

## Coverage Summary

- Components total: 70
- Components with source evidence: 70
- Components with demo evidence: 70
- Components with test evidence: 70
- Components with docs evidence: 69
- Components needing manual research: 0
- Blocked components: 无硬阻塞；`Row` / `Col` 的主要 docs/demo/test 证据归属 `grid`，`Drawer` / `Modal` 保留非标准关闭回调 review case。
