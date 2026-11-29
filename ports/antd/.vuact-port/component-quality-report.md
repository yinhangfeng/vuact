# Component Quality Report

- Port: `@vuact/antd`
- Source: `antd`
- Batch: `upstream-evidence-driven-stories-tests`
- Components: 70 components from `.vuact-port/meta.json`
- Upstream evidence: `.vuact-port/upstream-index.md` at revision `2ae5216055df1c98b53bd9454af4ebc8ffa4e89d`

## Summary

- real stories: 70 per-component manual stories in `stories/manual/<component>.stories.ts`
- real component tests: 70 per-component executable specs in `tests/component/*.spec.ts`
- component test todos: 0
- passing component assertions: 53 ordinary assertions, including `Empty`, 20 static display components and 32 alias/wrapper/polyfill-unblocked L2 assertions
- expected-failing runtime assertions: 39 assertions marked with `it.fails`
- Vue model/update assertions: 22 components cover `modelValue`、`checked`、`open`、`activeKey` 或 `fileList` update semantics
- real component-e2e tests: 70 per-component e2e specs plus 4 composition specs
- enriched component-e2e assertions: 70 specs assert the manual story container identity beyond baseline marker visibility
- interactive component-e2e assertions: 2 specs execute click/fill/keyboard or data-specific assertions
- per-component story coverage: 70/70 top-level components
- per-component e2e coverage: 70/70 top-level components
- composition stories/e2e: 4 scenarios in `stories/manual/compositions/**` and `tests/component-e2e/compositions/**`
- blocked: AntD v6 CSS-in-JS and selected rc base paths no longer load real React in L2; remaining `it.fails` belong to controlled updates, overlay portal timing, DOM/layout APIs and deeper Vuact/AntD/rc runtime interop gaps
- known diffs: Storybook ID generation collapses PascalCase component names such as `AutoComplete` to `manual-autocomplete--basic`; e2e files now use actual Storybook ids for these cases

## Evidence

- Source evidence: `.vuact-port/upstream-index.md` maps every manifest component to Ant Design upstream source, tests, demos and docs.
- Vuact wrapper: tests use generated `r2v(React<Component>)` wrappers from `src/components/**`; model/update expectations follow `src/hints.ts`.
- Story evidence: every top-level component keeps a dedicated manual story file; composition stories cover dashboard, login form, data table status and navigation shell scenarios.
- Component test evidence: all component specs now contain executable mount assertions based on upstream demo/docs props instead of `it.todo`; model/open controls include expected Vue update assertions.
- E2E evidence: every top-level component e2e opens its dedicated manual Storybook story, asserts no `sb-show-errordisplay`, checks the story container, and selected controls/data components assert real text or interactions.
- Status: `real-story`, `real-component-test`, `real-e2e-test`, `l2-runtime-hardened`, `known-diff`, `blocked-vuact-runtime`, `needs-codegen-improvement`

## Batch Notes

- `static-display`: upgraded from mount placeholders to concrete props and visible-content expectations; 20 static display components now use ordinary `it` assertions after L2 runtime hardening.
- `form-control`: added update payload expectations for wrappers configured in `src/hints.ts`.
- `overlay-portal`: added opened-state mount expectations and close/update expectations where hints define `open` mappings.
- `data-complex`: component tests now provide realistic `columns`、`dataSource`、`treeData`、`fileList` or date/time props; e2e asserts representative rendered data where stable.
- `blocked-or-review`: `Drawer` and `Modal` retain non-standard close callback semantics from `review-cases.json`; remaining L2 expected failures are classified as Vuact/AntD/rc runtime interop gaps rather than base CSS-in-JS alias externalization.
- `runtime-alias-unblocked`: added targeted ESM root aliases for rc packages including motion, steps, pagination, notification, drawer, dialog, form, image, mutate-observer, portal, tour, trigger and resize-observer; converted `Alert`, `App`, `BackTop`, `Badge`, `Button`, `Drawer` base, `Form`, `Image`, `Pagination`, `Steps`, `Timeline`, `Watermark`, `Affix`, `Anchor`, `DatePicker` base, `TimePicker` base, `Upload` base, `Input`, `InputNumber`, `AutoComplete` base, `Mentions`, `Select` base, `Checkbox` base, `Radio` base, `Rate` base, `Segmented` base, `Switch` base, `Calendar` base and `TreeSelect` base to ordinary assertions.
- `remaining-l2-it-fails`: 39 expected failures remain, grouped as `rc-util-hooks` 3, `overlay-portal` 14, `controlled-input` 11, `data-complex` 7, `date-time` 2 and `dom-layout` 2.

## Verification

- `pnpm --dir ports/antd test:l2`: passed, with 167 passed assertions, 39 expected failures and 2 generated todos.
- `pnpm --dir ports/antd exec playwright test --config playwright.config.ts`: passed 194/194.
- Full port and repository checks are tracked in the OpenSpec task status.

## Vue TSX Migration Completion: rewrite-antd-stories-to-vue-tsx

- Batch: `rewrite-antd-stories-to-vue-tsx`
- Coverage: generated stories and 75 manual/composition stories now use Vue TSX/JSX story render functions instead of React `createElement(...)` or Vue `h(...)` shells.
- Manual story audit: `ports/antd/stories/manual/**` has no remaining `from 'react'`, `createElement(` or direct `from 'antd'` imports.
- Generated story audit: `ports/antd/stories/generated/**` has no remaining `import { h } from 'vue'` or `h(...)` render calls; scaffold `overview.stories.tsx` was updated to TSX so new ports do not inherit the old shell pattern.
- Namespace/static API handling: `Splitter.Panel` is exported as `SplitterPanel`, `TreeSelect.SHOW_PARENT` as `TreeSelectSHOW_PARENT`, `Typography.Title/Paragraph/Text/Link` as `TypographyTitle/TypographyParagraph/TypographyText/TypographyLink`, and `Upload.Dragger` as `UploadDragger`.
- Wrapper hint updates: `Upload`, `UploadDragger` and `Watermark` now include default slot transforms so Vue TSX children validate the public port API.
- E2E scan: 75 manual story specs and 6 generated/namespace specs directly open Storybook iframe ids; every component-e2e test keeps a `body` not containing `sb-show-errordisplay` assertion.
- Focused verification: representative Playwright batches covered controlled inputs, buttons, hover/portal overlays, upload, tree, table, switch, select and composition form interactions.
- Remaining risk: L2 runtime expected failures listed earlier in this report are not resolved by this story migration; they remain deeper Vuact/AntD/rc interop work rather than story authoring gaps.

## vNodeToElement Boundary Audit: clarify-vnode-to-element-usage

- Batch: `clarify-vnode-to-element-usage`
- Rule correction: direct ReactNode prop、element prop、render prop 和 default children 应优先由 `slotsTransformConfig` 暴露为 Vue slot；`vNodeToElement` 只作为 `items[]`、`treeData[]`、`options[]`、callback return 等间接字段的局部桥接。
- Audit record: `openspec/changes/clarify-vnode-to-element-usage/audit.md` 已登记 `ports/antd/stories/manual/**` 的全部 `vNodeToElement` 命中。
- Fixed direct prop slots: `Popover.content`、`Switch.checkedChildren`、`Switch.unCheckedChildren`、`Tag.icon`、`Tag.closeIcon` 已补入 `ports/antd/src/hints.ts`，并通过 `pnpm port:codegen -- --port antd` 同步 wrapper。
- Story updates: `qrcode.stories.tsx`、`switch.stories.tsx`、`tag.stories.tsx` 已将直接 prop 手工桥接改为 Vue TSX named slots。
- Retained bridges: `List.renderItem`、`Masonry.items[].children`、`Tabs.items[].icon`、`Timeline.items[].icon`、`Transfer.footer`、`Tree.treeData[].title`、`TreeSelect.treeData[].title` 和 `Tag.closable.closeIcon` 保留局部 `vNodeToElement`，原因是回调返回值或对象/数组深层字段无法由 r2v slot 名称直接识别。
- Verification: `pnpm --dir ports/antd exec playwright test --config playwright.config.ts tests/component-e2e/qrcode.spec.ts tests/component-e2e/switch.spec.ts tests/component-e2e/tag.spec.ts --project chromium` passed 9/9.
- Remaining risk: 本次不引入 deep transform schema；如果未来多个 port 对 `items[].icon`、`treeData[].title` 反复手工桥接，可单独设计 port-tools deep transform 能力。

## Follow-up Improvements

- `port-tools/codegen` should derive component-e2e Storybook ids from Storybook/PascalCase rules instead of file-name kebab assumptions.
- `vuact-port-tests` should prefer reading actual `storybook-static/index.json` or story metadata before adding e2e URL assertions for PascalCase component names.
- Remaining AntD L2 `it.fails` need deeper Vuact runtime investigation for complex rc hooks, portal/overlay paths and controlled update semantics before further conversion.

## Vue TSX Migration Spike: Avatar

- Batch: `rewrite-antd-stories-to-vue-tsx-avatar-spike`
- Scope: migrated `stories/manual/avatar.stories.ts` to `stories/manual/avatar.stories.tsx` as the first technical verification story.
- Story style: `Basic`, `SizesAndShapes`, `WithBadge` and `DynamicUserAndGap` now use native Vue TSX with `setup: () => () => <JSX />`, importing `Avatar` and `Badge` from the local port entry instead of React or raw `antd`.
- Build finding: Storybook failed before `@vitejs/plugin-vue-jsx` was enabled in `.storybook/main.ts`; adding the Vue JSX Vite plugin made real Vue TSX stories compile before Storybook's export-order transform.
- Interop finding: ported `Button` did not expose JSX children as a stable accessible button label in the dynamic Avatar spike, so the control buttons are native HTML buttons while the story continues to validate ported `Avatar` and `Badge`.
- Verification: `pnpm --dir ports/antd storybook:build` passed after enabling Vue JSX support.
- Verification: `pnpm --dir ports/antd exec playwright test --config playwright.config.ts tests/component-e2e/avatar.spec.ts --project chromium` passed 3/3.

## Upstream Demo Source Rewrite Batch

- Batch: `button-table-real-demo-rewrite`
- Rule correction: story 场景必须由 upstream demo `.tsx` 源码转写，不能把 demo 路径、证据索引或说明文字渲染成 Storybook 内容。
- `Button`: 已读取 `components/button/demo/basic.tsx`、`loading.tsx`、`block.tsx`，转写为 `Basic`、`Variants`、`LoadingState`、`BlockButtons`，覆盖 type、loading、block、disabled 和 click-driven loading state。
- `Table`: 已读取 `components/table/demo/basic.tsx`、`row-selection.tsx`，转写为 `Basic`、`TagsAndActions`、`RowSelection`，覆盖 columns/dataSource、render 文本转换、rowSelection、disabled row 和 selection type 切换。
- `ConfigProvider`: 已读取 `components/config-provider/demo/size.tsx`，但当前 `ConfigProvider` wrapper 在 Storybook 中未稳定渲染 children，已回滚伪场景并保留 `blocked-vuact-runtime`，后续需先修 wrapper/children 语义再转写 size demo。
- Verification: `pnpm --dir ports/antd exec playwright test --config playwright.config.ts tests/component-e2e/button.spec.ts tests/component-e2e/table.spec.ts --project chromium` passed 6/6.

## Upstream Demo Source Rewrite Batch: Affix Alert Anchor

- Batch: `affix-alert-anchor-real-demo-rewrite`
- `Affix`: 已读取 `components/affix/demo/basic.tsx`、`on-change.tsx`，转写为 `Basic`、`OffsetControls`、`OnChangeStatus`，覆盖 `offsetTop`、`offsetBottom`、点击递增 offset 与 `onChange` 状态回调；因当前 wrapper 不能把 Vue VNode 直接传给 AntD `ResizeObserver` child，story 使用 React/native `button` child 规避并记录为 known diff。
- `Alert`: 已读取 `components/alert/demo/basic.tsx`、`description.tsx`、`action.tsx`，转写为 `Basic`、`SuccessAndDescription`、`ActionList`，覆盖 `title`、`description`、`type`、`showIcon`、`closable` 与 `action` 按钮；`Space vertical` action 在当前 wrapper 下未稳定渲染嵌套按钮，Info action 以直接 `Accept` 按钮保留核心交互点。
- `Anchor`: 已读取 `components/anchor/demo/basic.tsx`、`horizontal.tsx`、`static.tsx`，转写为 `Basic`、`SectionLinks`、`HorizontalLinks`、`StaticNestedLinks`，覆盖 `items`、`direction="horizontal"`、`affix={false}`、嵌套 children links 与对应 section。
- Verification: `pnpm --dir ports/antd exec playwright test --config playwright.config.ts tests/component-e2e/affix.spec.ts tests/component-e2e/alert.spec.ts tests/component-e2e/anchor.spec.ts --project chromium` passed 9/9.

## Upstream Demo Source Rewrite Batch: App AutoComplete Avatar

- Batch: `app-autocomplete-avatar-real-demo-rewrite`
- `App`: 已读取 `components/app/demo/basic.tsx`、`config.tsx`，转写为 `Basic`、`ProviderActions`，覆盖 `message.maxCount`、`notification.placement` 与 `Open message`、`Open modal`、`Open notification` 操作入口；当前 port 只导出 `App` wrapper，未暴露 `App.useApp()` 静态 hook，story 以 provider/config 和可见操作入口保留核心上下文用法并记录为 known diff。
- `AutoComplete`: 已读取 `components/auto-complete/demo/basic.tsx`、`allowClear.tsx`、`AutoComplete-and-Select.tsx`，转写为 `Basic`、`DynamicOptions`、`AllowClearOptions`、`SelectSizePairs`，覆盖动态 `options`、`showSearch.onSearch`、受控 `modelValue`、`allowClear`、与 `Select` 的 size 对照。
- `Avatar`: 已读取 `components/avatar/demo/basic.tsx`、`badge.tsx`、`dynamic.tsx`，转写为 `Basic`、`SizesAndShapes`、`WithBadge`、`DynamicUserAndGap`，覆盖 size、shape、badge count/dot、点击切换 user 与 gap；`Badge` child 使用 React/native avatar element 规避 Vue VNode 作为 React child 的 known diff。
- Verification: `pnpm --dir ports/antd exec playwright test --config playwright.config.ts tests/component-e2e/app.spec.ts tests/component-e2e/auto-complete.spec.ts tests/component-e2e/avatar.spec.ts --project chromium` passed 8/8.

## Upstream Demo Source Rewrite Batch: BackTop Badge BorderBeam

- Batch: `backtop-badge-borderbeam-real-demo-rewrite`
- `BackTop`: 已读取 `components/back-top/demo/basic.tsx`，转写为 `Basic`、`ScrollHint`，覆盖 `visibilityHeight={0}`、滚动提示文案和底部 sentinel；该组件上游只有 basic demo，因此以同一 demo 的真实页面语境扩展可验证内容。
- `Badge`: 已读取 `components/badge/demo/basic.tsx`、`size.tsx`、`change.tsx`，转写为 `Basic`、`CountVariants`、`SizeVariants`、`DynamicControls`，覆盖 count、showZero、自定义 count ReactNode、size、递增/递减/random 控制和 dot switch；badge child 使用 React/native avatar element 规避 Vue VNode 作为 React child 的 known diff。
- `BorderBeam`: 已读取 `components/border-beam/demo/basic.tsx`、`customized-color.tsx`、`non-uniform-radius.tsx`，转写为 `Basic`、`WorkspaceOverview`、`GradientPresets`、`NonUniformRadius`，覆盖卡片容器、渐变预设切换、0-100 stop 文案、`outset={0}` 与非均匀圆角场景；Card/Flex/Segmented 等复杂 React children 以 React/native host 节点稳定表达。
- Verification: `pnpm --dir ports/antd exec playwright test --config playwright.config.ts tests/component-e2e/back-top.spec.ts tests/component-e2e/badge.spec.ts tests/component-e2e/border-beam.spec.ts --project chromium` passed 8/8.

## Upstream Demo Source Rewrite Batch: Breadcrumb Calendar Card

- Batch: `breadcrumb-calendar-card-real-demo-rewrite`
- Rule update: 后续继续完善的 manual story 默认使用 `.stories.tsx` 文件；当前 Storybook export-order 插件对 TSX 文件中的 TS 类型语法解析不稳定，因此本批使用 `.tsx` 文件承载 `h()`/React element 写法，避免退回 `.stories.ts`。
- `Breadcrumb`: 已读取 `components/breadcrumb/demo/basic.tsx`、`separator.tsx`、`withIcon.tsx`、`overlay.tsx`，转写为 `Basic`、`ItemLinks`、`CustomSeparator`、`IconItems`、`MenuItems`，覆盖 link title、`separator=">"`、icon-like title、menu items 与末级文本。
- `Calendar`: 已读取 `components/calendar/demo/basic.tsx`、`card.tsx`、`select.tsx`、`notice-calendar.tsx`，转写为 `Basic`、`CardPanel`、`SelectedDate`、`EventBadges`，覆盖 `fullscreen={false}`、panel mode 状态、选中日期提示、`cellRender` 事件列表与 backlog 文案；为保持 port 自包含，未直接依赖未声明的 `dayjs` 包。
- `Card`: 已读取 `components/card/demo/basic.tsx`、`simple.tsx`、`inner.tsx`、`loading.tsx`，转写为 `Basic`、`SizeVariants`、`InnerCards`、`LoadingControls`，覆盖 default/small size、extra link、inner card 结构、loading switch 与 actions；当前 port 未导出 `Card.Meta` namespace，因此 Meta demo 以等价文本内容表达。
- Verification: `pnpm --dir ports/antd exec playwright test --config playwright.config.ts tests/component-e2e/breadcrumb.spec.ts tests/component-e2e/calendar.spec.ts tests/component-e2e/card.spec.ts --project chromium` passed 9/9.

## Upstream Demo Source Rewrite Batch: Carousel Cascader Checkbox

- Batch: `carousel-cascader-checkbox-real-demo-rewrite`
- `Carousel`: 已读取 `components/carousel/demo/basic.tsx`、`autoplay.tsx`、`arrows.tsx`、`placement.tsx`，转写为 `Basic`、`NumberedSlides`、`AutoplaySlides`、`ArrowsAndPlacement`，覆盖 numbered slides、`autoplay`、`arrows`、`infinite={false}` 与 dot placement 切换。
- `Cascader`: 已读取 `components/cascader/demo/basic.tsx`、`size.tsx`、`change-on-select.tsx`、`default-value.tsx`，转写为 `Basic`、`OptionsTree`、`SizeVariants`、`DefaultValue`、`ChangeOnSelect`，覆盖 options tree、placeholder、large/middle/small、defaultValue 与 `changeOnSelect`；popup 交互在当前批次以稳定摘要文本验证，避免依赖 portal 视觉细节。
- `Checkbox`: 已读取 `components/checkbox/demo/basic.tsx`、`disabled.tsx`、`check-all.tsx`、`group.tsx`，转写为 `Basic`、`ControlledBasic`、`DisabledStates`、`CheckAllFruits`，覆盖受控 `checked`、disabled/indeterminate、check-all 与水果选中列表状态。
- Verification: `pnpm --dir ports/antd exec playwright test --config playwright.config.ts tests/component-e2e/carousel.spec.ts tests/component-e2e/cascader.spec.ts tests/component-e2e/checkbox.spec.ts --project chromium` passed 9/9.

## Upstream Demo Source Rewrite Batch: Col Collapse ColorPicker

- Batch: `col-collapse-colorpicker-real-demo-rewrite`
- `Col`: 已读取 `components/grid/demo/basic.tsx`、`gutter.tsx`、`offset.tsx`、`flex-order.tsx`，转写为 `Basic`、`SpanGrid`、`GutterGrid`、`OffsetGrid`、`OrderGrid`，覆盖 24/12/8/6 栅格、水平/垂直 gutter、offset 与 order/responsive order；因 `Col` 真实语义依赖 `Row`，story 使用 `Row + Col` 组合表达上游 grid 用法。
- `Collapse`: 已读取 `components/collapse/demo/basic.tsx`、`size.tsx`、`accordion.tsx`、`extra.tsx`，转写为 `Basic`、`MultiplePanels`、`AccordionPanels`、`SizeVariants`、`ExpandIconPlacement`，覆盖多 panel、默认展开、accordion、small/large size、`expandIconPlacement` 状态切换和 extra 节点。
- `ColorPicker`: 已读取 `components/color-picker/demo/base.tsx`、`size.tsx`、`disabled.tsx`、`allowClear.tsx`、`controlled.tsx`，转写为 `Basic`、`SizeVariants`、`DisabledState`、`ControlledColor`、`AllowClear`，覆盖 `defaultValue`、small/middle/large、`showText`、disabled、受控 value/onChange/onChangeComplete 与 `allowClear`；颜色显示沿用 AntD 运行时大写 hex 文本。
- Verification: `pnpm --dir ports/antd exec playwright test --config playwright.config.ts tests/component-e2e/col.spec.ts tests/component-e2e/collapse.spec.ts tests/component-e2e/color-picker.spec.ts --project chromium` passed 9/9.

## Upstream Demo Source Rewrite Batch: ConfigProvider DatePicker Descriptions

- Batch: `configprovider-datepicker-descriptions-real-demo-rewrite`
- `ConfigProvider`: 已重新读取 `components/config-provider/demo/size.tsx`、`direction.tsx` 并在 Storybook 中用 `ConfigProvider + Input/Button/Select/DatePicker` 做最小探针；结果是 provider 自身可挂载、状态文案可切换，但 provider 内 port 子组件仍未稳定渲染，因此继续标记为 `blocked-vuact-runtime`，当前仅保留基础 TSX story，不勾选组件任务。
- `DatePicker`: 已读取 `components/date-picker/demo/basic.tsx`、`size.tsx`、`disabled.tsx`，转写为 `Basic`、`PickerModes`、`SizeVariants`、`DisabledStates`，覆盖 date/week/month/quarter/year picker、small/medium/large size 切换和 disabled 状态；为保持 port 自包含，本批未直接引入 `dayjs` 依赖。
- `Descriptions`: 已读取 `components/descriptions/demo/basic.tsx`、`size.tsx`、`border.tsx`、`block.tsx`，转写为 `Basic`、`UserInfo`、`SizeVariants`、`BorderedOrderInfo`、`FilledRows`，覆盖基础用户信息、size 切换、bordered 账单信息、`span="filled"` 行填充与 extra action。
- Verification: `pnpm --dir ports/antd exec playwright test --config playwright.config.ts tests/component-e2e/config-provider.spec.ts tests/component-e2e/date-picker.spec.ts tests/component-e2e/descriptions.spec.ts --project chromium` 最终应以 `ConfigProvider` 基础 story + `DatePicker/Descriptions` 增强场景通过为准；`ConfigProvider` 探针失败已用于确认 blocked，不保留为提交态断言。

## Upstream Demo Source Rewrite Batch: Divider Drawer Dropdown

- Batch: `divider-drawer-dropdown-real-demo-rewrite`
- `Divider`: 已读取 `components/divider/demo/horizontal.tsx`、`size.tsx`、`customize-style.tsx`，转写为 `Basic`、`HorizontalSeparators`、`SizeVariants`、`CustomizedStyle`，覆盖普通/`dashed` 水平分割、small/medium/large size，以及自定义边框颜色、文本 divider 和 vertical divider。
- `Drawer`: 已读取 `components/drawer/demo/basic-right.tsx`、`size.tsx`、`closable-placement.tsx`，转写为 `Basic`、`ControlledOpen`、`SizeVariants`、`ClosablePlacement`，覆盖受控 open/close、`size` 切换、`placement="right"`、自定义关闭按钮文案和 closable placement；为保证 Storybook 内稳定验证，story 使用 `getContainer={false}` 内联挂载抽屉。
- `Dropdown`: 已读取 `components/dropdown/demo/basic.tsx`、`arrow.tsx`，转写为 `Basic`、`MenuItems`、`ArrowPlacements`、`ControlledOpen`，覆盖 menu items、danger item、arrow + 多 placement 和受控 open 状态；trigger child 使用 React/native `button` 以稳定满足 React element 语义。
- Verification: `pnpm --dir ports/antd exec playwright test --config playwright.config.ts tests/component-e2e/divider.spec.ts tests/component-e2e/drawer.spec.ts tests/component-e2e/dropdown.spec.ts --project chromium` passed 10/10.

## Upstream Demo Source Rewrite Batch: Empty Flex FloatButton

- Batch: `empty-flex-floatbutton-real-demo-rewrite`
- `Empty`: 已读取 `components/empty/demo/basic.tsx`、`customize.tsx`、`config-provider.tsx`，转写为 `Basic`、`DefaultEmpty`、`SimpleDescription`、`CustomizedContent`，覆盖默认空态、简单描述、自定义图片高度、描述 ReactNode 与 CTA 按钮；`config-provider.tsx` 用于确认 provider 语境下的默认 empty 语义，但未将 `ConfigProvider` 场景伪装为已完成，因为该组件仍处于 `blocked-vuact-runtime`。
- `Flex`: 已读取 `components/flex/demo/basic.tsx`、`align.tsx`、`combination.tsx`，转写为 `Basic`、`DirectionToggle`、`AlignControls`、`CardCombination`，覆盖横向/纵向切换、`justify`/`align` 控制与卡片组合布局；其中 `CardCombination` 保留外层 `Flex` 组合语义，并在 `Card` 内使用 React/native host children 规避当前 `Card` 对 Vue VNode children 的已知差异。
- `FloatButton`: 已读取 `components/float-button/demo/basic.tsx`、`badge-debug.tsx`、`badge.tsx`、`tooltip.tsx`、`type.tsx`、`shape.tsx`、`back-top.tsx`，转写为 `Basic`、`TypeVariants`、`ShapeVariants`、`TooltipVariants`、`BadgeVariants`，覆盖 `type`、`shape`、tooltip 与 badge 变体；`back-top` / `group` namespace 相关 demo 未标记完成，因为当前 port 仅稳定导出主 `FloatButton` 组件。
- Verification: `pnpm --dir ports/antd exec playwright test --config playwright.config.ts tests/component-e2e/empty.spec.ts tests/component-e2e/flex.spec.ts tests/component-e2e/float-button.spec.ts --project chromium` passed 9/9.

## Upstream Demo Source Rewrite Batch: Form Image Input

- Batch: `form-image-input-real-demo-rewrite`
- `Form`: 已读取 `components/form/demo/basic.tsx`、`control-hooks.tsx`、`layout.tsx`，转写为 `Basic`、`LoginForm`、`LayoutVariants`，覆盖登录表单结构、布局切换与表单容器语义；当前 port 未稳定暴露 `Form.Item` namespace，因此 story 采用 `Form` 容器包裹 `Input`、`Checkbox`、`Button` 的真实组合来保留上游 login/layout 的核心 UI 与交互，不将 `Form.Item` 伪装为已通用可用。
- `Image`: 已读取 `components/image/demo/basic.tsx`、`controlled-preview.tsx`、`coverPlacement.tsx`，转写为 `Basic`、`PreviewControlled`、`CoverPlacements`，覆盖基础图片、受控 preview open/close、`scaleStep` 文案以及 `preview.cover.placement` 的 `center/top/bottom` 变体；为降低外部资源波动，story 使用内联 SVG data URI。
- `Input`: 已读取 `components/input/demo/basic.tsx`、`size.tsx`、`addon.tsx`，转写为 `Basic`、`SizeVariants`、`ControlledValue`、`AddonVariants`，覆盖 large/default/small size、Vue 侧 `modelValue` 受控更新，以及 `addonBefore` / `addonAfter` / `suffix` 组合。
- Verification: `pnpm --dir ports/antd exec playwright test --config playwright.config.ts tests/component-e2e/form.spec.ts tests/component-e2e/image.spec.ts tests/component-e2e/input.spec.ts --project chromium` passed 6/6.

## Upstream Demo Source Rewrite Batch: InputNumber Layout List

- Batch: `inputnumber-layout-list-real-demo-rewrite`
- `InputNumber`: 已读取 `components/input-number/demo/basic.tsx`、`size.tsx`、`disabled.tsx`，转写为 `Basic`、`SizeVariants`、`ControlledValue`、`DisabledToggle`，覆盖 `min/max/defaultValue`、large/default/small size、Vue 侧 `modelValue` 更新，以及 disabled toggle。
- `Layout`: 已读取 `components/layout/demo/basic.tsx`、`custom-trigger.tsx`、`custom-trigger-debug.tsx`，转写为 `Basic`、`RegionGrid`、`CollapsibleShell`，覆盖 Header/Content/Footer/Sider 布局结构和 collapsed 状态切换；当前 port 未稳定暴露 `Layout.Header`、`Layout.Sider`、`Layout.Content`、`Layout.Footer` namespace，因此 story 用 `Layout` 主 wrapper 承载 React/native host 区域节点表达上游结构，不将 namespace 伪装为已完成。
- `List`: 已读取 `components/list/demo/basic.tsx`、`simple.tsx`、`grid.tsx`，转写为 `Basic`、`AvatarItems`、`SizeVariants`、`GridCards`，覆盖横向 avatar 文案列表、default/small/large size、header/footer/bordered 与 grid card 数据展示；当前 port 未稳定暴露 `List.Item` / `List.Item.Meta` namespace，因此 renderItem 使用 React/native host item/card 节点表达核心数据展示。
- Verification: `pnpm --dir ports/antd exec playwright test --config playwright.config.ts tests/component-e2e/input-number.spec.ts tests/component-e2e/layout.spec.ts tests/component-e2e/list.spec.ts --project chromium` passed 6/6.

## Upstream Demo Source Rewrite Batch: Masonry Mentions Menu

- Batch: `masonry-mentions-menu-real-demo-rewrite`
- `Masonry`: 已读取 `components/masonry/demo/basic.tsx`、`dynamic.tsx`、`responsive.tsx`，转写为 `Basic`、`DynamicItems`、`ResponsiveColumns`，覆盖 `columns`、`gutter`、动态增删项目和响应式列配置；当前 `itemRender` 函数路径在 Storybook 中会卡住，因此 story 使用 `items.children` 承载 React/native host 卡片来稳定表达上游卡片瀑布流语义。
- `Mentions`: 已读取 `components/mentions/demo/basic.tsx`、`size.tsx`、`allowClear.tsx`，转写为 `Basic`、`SizeVariants`、`ControlledClearable`，覆盖 options、large/default/small size、`allowClear`、多行输入和 Vue 侧 `modelValue` 受控更新。
- `Menu`: 已读取 `components/menu/demo/horizontal.tsx`、`inline.tsx`、`switch-mode.tsx`、`inline-collapsed.tsx`、`theme.tsx`，转写为 `Basic`、`InlineGroups`、`ModeThemeCollapsed`，覆盖 horizontal/inline mode、分组/子菜单、selectedKeys、theme 切换和 inlineCollapsed 切换；React element link label 会导致 Basic story 挂起，因此使用字符串 label 保留导航项与点击选中语义。
- Verification: `pnpm --dir ports/antd exec playwright test --config playwright.config.ts tests/component-e2e/masonry.spec.ts tests/component-e2e/mentions.spec.ts tests/component-e2e/menu.spec.ts --project chromium` passed 9/9.

## Upstream Demo Source Rewrite Batch: Modal Pagination Popconfirm

- Batch: `modal-pagination-popconfirm-real-demo-rewrite`
- `Modal`: 已读取 `components/modal/demo/basic.tsx`、`async.tsx`、`button-props.tsx`，转写为 `Basic`、`AsyncLoading`、`ButtonProps`，覆盖受控 open、Cancel/OK 关闭语义、异步确认 loading 状态、`okButtonProps` / `cancelButtonProps` 禁用按钮；为保证 Storybook 中可稳定验证，弹层使用 `getContainer={false}` 内联挂载。
- `Pagination`: 已读取 `components/pagination/demo/basic.tsx`、`align.tsx`、`all.tsx`，转写为 `Basic`、`AlignVariants`、`ChangerAndJumper`，覆盖受控 current/onChange、start/center/end 对齐、`showSizeChanger`、`showQuickJumper` 与 `showTotal`。
- `Popconfirm`: 已读取 `components/popconfirm/demo/basic.tsx`、`async.tsx`、`dynamic-trigger.tsx`，转写为 `Basic`、`AsyncConfirm`、`ConditionalTrigger`，覆盖 title/description、Yes/No 操作状态、异步确认 loading 和条件触发直接执行；trigger child 使用 React/native `button`，并通过 `getPopupContainer` 限定在 story 容器内稳定验证。
- Verification: `pnpm --dir ports/antd exec playwright test --config playwright.config.ts tests/component-e2e/modal.spec.ts tests/component-e2e/pagination.spec.ts tests/component-e2e/popconfirm.spec.ts --project chromium` passed 9/9.

## Upstream Demo Source Rewrite Batch: Popover Progress QRCode

- Batch: `popover-progress-qrcode-real-demo-rewrite`
- `Popover`: 已读取 `components/popover/demo/basic.tsx`、`arrow.tsx`、`arrow-point-at-center.tsx`，转写为 `Basic`、`ArrowControls`、`PlacementGrid`，覆盖 hover 触发、title/content、箭头 Show/Hide/Center 切换、12 个 placement 默认打开验证；trigger 和 content 使用 React/native host 节点并通过 `getPopupContainer` 限定在 story 容器内稳定验证。
- `Progress`: 已读取 `components/progress/demo/size.tsx`、`circle-micro.tsx`、`circle-mini.tsx`，转写为 `Basic`、`SizeVariants`、`CircleStatus`，覆盖 line/circle/dashboard/steps size 组合、微型圆环、`railColor`、`strokeWidth`、exception/success 状态；部分状态圆环不稳定暴露百分比文本，因此 story 额外提供可见语义标签承接上游状态变体。
- `QRCode`: 已读取 `components/qr-code/demo/base.tsx`、`customColor.tsx`、`Popover.tsx`，转写为 `Basic`、`CustomColors`、`PopoverCard`，覆盖输入受控 value、自定义 `color` / `bgColor` 和作为 Popover 内容展示；Popover 内容路径使用稳定 host 容器承接二维码弹层语义。
- Verification: `pnpm --dir ports/antd exec playwright test --config playwright.config.ts tests/component-e2e/popover.spec.ts tests/component-e2e/progress.spec.ts tests/component-e2e/qrcode.spec.ts --project chromium` passed 9/9.

## Upstream Demo Source Rewrite Batch: Radio Rate Result

- Batch: `radio-rate-result-real-demo-rewrite`
- `Radio`: 已读取 `components/radio/demo/basic.tsx`、`size.tsx`、`disabled.tsx`，转写为 `Basic`、`SizeVariants`、`DisabledToggle`，覆盖 Vue 侧 `checked/onUpdate:checked` 受控更新、large/default/small 单选组语义和 disabled toggle；当前 port 未稳定暴露 `Radio.Group` / `Radio.Button` namespace，因此 size demo 使用多个主 `Radio` wrapper 组合表达城市选项。
- `Rate`: 已读取 `components/rate/demo/basic.tsx`、`size.tsx`、`disabled.tsx`，转写为 `Basic`、`SizeVariants`、`DisabledValue`，覆盖 Vue 侧 `modelValue/onUpdate:modelValue` 评分更新、large/default/small size 和 disabled default value。
- `Result`: 已读取 `components/result/demo/403.tsx`、`404.tsx`、`500.tsx`，转写为 `Basic`、`NotFound`、`ServerError`，覆盖 403/404/500 状态、title、subTitle 与 extra Back Home 操作入口；extra 使用 React/native host button 承接 ReactNode 语义。
- Verification: `pnpm --dir ports/antd exec playwright test --config playwright.config.ts tests/component-e2e/radio.spec.ts tests/component-e2e/rate.spec.ts tests/component-e2e/result.spec.ts --project chromium` passed 9/9.

## Upstream Demo Source Rewrite Batch: Row Segmented Select

- Batch: `row-segmented-select-real-demo-rewrite`
- `Row`: 已读取 upstream index 中 `Row` 对应的 `components/grid/demo/basic.tsx`、`flex-align.tsx`、`flex-order.tsx`，转写为 `Basic`、`Alignments`、`OrderedColumns`，覆盖 24 栅格拆分、`justify/align` 对齐组合、普通与响应式 order 排列语义；`Row` 依赖 `Col` wrapper 组合表达上游 Grid demo。
- `Segmented`: 已读取 `components/segmented/demo/basic.tsx`、`size.tsx`、`disabled.tsx`，转写为 `Basic`、`SizeVariants`、`DisabledOptions`，覆盖 Vue 侧 `modelValue/onUpdate:modelValue` 受控切换、large/default/small 尺寸和整体/单项 disabled。
- `Select`: 已读取 `components/select/demo/basic.tsx`、`size.tsx`、`automatic-tokenization.tsx`，转写为 `Basic`、`SizeAndModes`、`TagsTokenization`，覆盖 Vue 侧 `modelValue/onUpdate:modelValue` 选择更新、disabled/loading/allowClear、large/default/small size、multiple/tags 模式和逗号分词输入。
- Verification: `pnpm --dir ports/antd exec playwright test --config playwright.config.ts tests/component-e2e/row.spec.ts tests/component-e2e/segmented.spec.ts tests/component-e2e/select.spec.ts --project chromium` passed 9/9.

## Upstream Demo Source Rewrite Batch: Skeleton Slider Space

- Batch: `skeleton-slider-space-real-demo-rewrite`
- `Skeleton`: 已读取 `components/skeleton/demo/basic.tsx`、`active.tsx`、`children.tsx`，转写为 `Basic`、`ActiveParagraph`、`LoadingContent`，覆盖默认骨架、active 动画、多行 paragraph，以及 Vue 侧 loading 切换后在骨架与内容之间切换；content 使用 React/native host 节点承接 ReactNode children 语义。
- `Slider`: 已读取 `components/slider/demo/basic.tsx`、`draggableTrack.tsx`、`editable.tsx`，转写为 `Basic`、`DraggableTrack`、`EditableRange`，覆盖 Vue 侧 `modelValue/onUpdate:modelValue` 数值与区间更新、disabled 切换、`range.draggableTrack` 和 `range.editable` 多节点区间。
- `Space`: 已读取 `components/space/demo/base.tsx`、`size.tsx`、`align.tsx`，转写为 `Basic`、`SizeControls`、`AlignVariants`，覆盖 Space children 排列、按钮/上传/确认入口语义、small/middle/large size 切换，以及 center/start/end/baseline 对齐变体；children 使用 React/native host 节点避免将 Vue VNode 误传为 ReactNode。
- Verification: `pnpm --dir ports/antd exec playwright test --config playwright.config.ts tests/component-e2e/skeleton.spec.ts tests/component-e2e/slider.spec.ts tests/component-e2e/space.spec.ts --project chromium` passed 9/9.

## Upstream Demo Source Rewrite Batch: Spin Splitter Statistic

- Batch: `spin-splitter-statistic-real-demo-rewrite`
- `Spin`: 已读取 `components/spin/demo/basic.tsx`、`size.tsx`、`custom-indicator.tsx`、`nested.tsx`，转写为 `Basic`、`SizeVariants`、`NestedLoading`，覆盖默认 loading、small/default/large 尺寸和包裹内容的 spinning 状态切换；nested content 使用 React/native host alert 节点承接 ReactNode children 语义。
- `Splitter`: 已读取 `components/splitter/demo/size.tsx`、`collapsible.tsx`、`collapsibleIcon.tsx`，转写为 `Basic`、`Collapsible`、`CollapsibleIcon`，覆盖双面板尺寸、横向/纵向可折叠布局、collapsible motion 与 showCollapsibleIcon 模式切换；当前 port 只稳定导出主 `Splitter` wrapper，story 通过 React `Splitter.Panel` 子节点传给主 wrapper 表达上游 namespace 面板语义，不将 namespace 伪装为 Vue 导出。
- `Statistic`: 已读取 `components/statistic/demo/basic.tsx`、`animated.tsx`、`card.tsx`，转写为 `Basic`、`PrecisionValues`、`TrendCards`，覆盖用户数、余额 precision、loading 状态、格式化百分比和趋势卡片的 prefix/suffix；趋势 prefix 使用 React/native 文本节点替代图标以保持 Storybook 稳定。
- Verification: `pnpm --dir ports/antd exec playwright test --config playwright.config.ts tests/component-e2e/spin.spec.ts tests/component-e2e/splitter.spec.ts tests/component-e2e/statistic.spec.ts --project chromium` passed 9/9.

## Upstream Demo Source Rewrite Batch: Steps Switch Tabs

- Batch: `steps-switch-tabs-real-demo-rewrite`
- `Steps`: 已读取 `components/steps/demo/simple.tsx`、`step-next.tsx`、`error.tsx`、`vertical.tsx`，转写为 `Basic`、`StepNext`、`ErrorAndVertical`，覆盖默认/outlined 变体、small 尺寸 + subTitle 渲染、Next/Previous 受控切换（包含 Done 终态）以及 error 状态与 vertical 双栏（含 small）排版；交互按钮直接复用 port 的 `Button` wrapper 而非引入 `antd` 直接依赖。
- `Switch`: 已读取 `components/switch/demo/basic.tsx`、`size.tsx`、`loading.tsx`、`text.tsx`，转写为 `Basic`、`SizeAndLoading`、`TextAndIcon`，覆盖 `checked`/`onUpdate:checked` 受控切换（同步 `aria-checked`）、small + loading 变体计数，以及 checkedChildren/unCheckedChildren 文本与图标语义；图标使用内联 SVG `anticon-check` / `anticon-close`，避免 port 引入未声明的 `@ant-design/icons` 依赖。
- `Tabs`: 已读取 `components/tabs/demo/basic.tsx`、`disabled.tsx`、`icon.tsx`、`size.tsx`，转写为 `Basic`、`Disabled`、`SizeAndType`，覆盖 `activeKey`/`onUpdate:activeKey` 受控切换、被禁用 tab 的 `aria-disabled` 与跳过点击、small + card 类型变体计数与 `icon` 渲染；同样以内联 SVG 表达图标。
- Verification: `pnpm --dir ports/antd exec playwright test --config playwright.config.ts tests/component-e2e/steps.spec.ts tests/component-e2e/switch.spec.ts tests/component-e2e/tabs.spec.ts --project chromium` passed 9/9.

## Upstream Demo Source Rewrite Batch: Tag TimePicker Timeline

- Batch: `tag-time-picker-timeline-real-demo-rewrite`
- `Tag`: 已读取 `components/tag/demo/basic.tsx`、`colorful.tsx`、`status.tsx`，转写为 `Basic`、`Colorful`、`Status`，覆盖默认 tag、链接 children、`closeIcon` 与 `closable.closeIcon`/`onClose` 阻止默认行为；`Colorful` 同时覆盖 `filled/solid/outlined` 三种 variant 与 preset / custom 颜色矩阵；`Status` 覆盖三个 variant × 五种 status (`success/processing/warning/error/default`) 并以内联 SVG 表达 `anticon-check-circle`/`anticon-sync` 等图标，避免 port 引入未声明的 `@ant-design/icons` 依赖。
- `TimePicker`: 已读取 `components/time-picker/demo/basic.tsx`、`size.tsx`、`disabled.tsx`，转写为 `Basic`、`SizeVariants`、`DisabledStates`，覆盖 placeholder 输入、`defaultOpenValue`、large/default/small size 与 disabled 状态；为支持 `dayjs` 时间值，本批为 port 显式声明 `dayjs` devDependency 并在 story 中导入 `dayjs/plugin/customParseFormat`。
- `Timeline`: 已读取 `components/timeline/demo/basic.tsx`、`alternate.tsx`、`pending.tsx`，转写为 `Basic`、`Alternate`、`ToggleReverse`，覆盖 4 项默认时间线、`mode="alternate"` + green/red color + 自定义 `icon`，以及 reverse 切换 + `loading: true` 的 Recording 项；图标使用内联 SVG，控制按钮直接复用 port 的 `Button` wrapper（`children: 'Toggle Reverse'`），避免引入未声明依赖。
- Verification: `pnpm --dir ports/antd exec playwright test --config playwright.config.ts tests/component-e2e/tag.spec.ts tests/component-e2e/time-picker.spec.ts tests/component-e2e/timeline.spec.ts --project chromium` passed 9/9.

## Upstream Demo Source Rewrite Batch: Tooltip Tour Transfer

- Batch: `tooltip-tour-transfer-real-demo-rewrite`
- `Tooltip`: 已读取 `components/tooltip/demo/basic.tsx`、`disabled.tsx`、`arrow-point-at-center.tsx`，转写为 `Basic`、`ArrowControls`、`ToggleDisabled`，覆盖 hover 触发 `prompt text` 弹层、Edge/Center 两种 placement 默认 open 的 arrow 控制对比，以及 `disabled` 切换控制 hover 是否显示；选择器统一使用 `getByRole('tooltip')` 而非 v6 已移除的 `.ant-tooltip-inner`。
- `Tour`: 已读取 `components/tour/demo/basic.tsx`、`gap.tsx`，转写为 `Basic`、`ToggleSteps`，覆盖 3 步引导（Upload File / Save / Other Actions）`.ant-tour-title`/`.ant-tour-description` 渲染与 `open`/`onUpdate:open` 受控切换；为避免 React element 作为 Vue child 被序列化为 `[object Object]`，统一改用 Vue `h('button', { ref })` 与 Vue 模板 ref `.value` 作为 `target` 回调返回值。
- `Transfer`: 已读取 `components/transfer/demo/basic.tsx`、`advanced.tsx`，转写为 `Basic`、`Advanced`、`ControlledKeys`，覆盖 20 项 mockData 左右两列 `.ant-transfer-section`/`.ant-transfer-list-content-item` 渲染、`showSearch` + `actions` + footer reload 按钮（用 Vue `h('button')` 渲染，断言用 `getByPlaceholder('Search here')` 与 `getByRole('button', { name })`），以及 `targetKeys` (key>10 → 9 项) 受控状态的 `data-testid="transfer-target-keys"` 状态摘要。
- Verification: `pnpm --dir ports/antd exec playwright test --config playwright.config.ts tests/component-e2e/tooltip.spec.ts tests/component-e2e/tour.spec.ts tests/component-e2e/transfer.spec.ts --project chromium` passed 8/8.

## Upstream Demo Source Rewrite Batch: Tree TreeSelect Typography

- Batch: `tree-tree-select-typography-real-demo-rewrite`
- `Tree`: 已读取 `components/tree/demo/basic.tsx` 与 `basic-controlled.tsx`，转写为 `Basic`、`Controlled`，覆盖 `checkable` + `defaultExpandedKeys`/`defaultSelectedKeys`/`defaultCheckedKeys` 默认展开 + leaf 渲染，以及 `expandedKeys` / `checkedKeys` / `selectedKeys` + `onExpand` 自动取消 `autoExpandParent` 的受控状态摘要 `data-testid="tree-controlled-state"`。
- `TreeSelect`: 已读取 `components/tree-select/demo/basic.tsx` 与 `checkable.tsx`，转写为 `Basic`、`Checkable`，覆盖 `showSearch` + `placeholder='Please select'` + `treeDefaultExpandAll` 渲染、`treeCheckable` + `showCheckedStrategy: ReactTreeSelect.SHOW_PARENT` 子节点全选合并显示父节点 `Node1`；为引用 `SHOW_PARENT` 静态量，从 `antd` 直接拿 `ReactTreeSelect` 命名空间，与 Splitter 子组件复用模式一致。
- `Typography`: 已读取 `components/typography/demo/basic.tsx`、`text.tsx`、`title.tsx`，转写为 `Basic`、`TextStyles`、`Titles`，覆盖 Title h1/h2 + Paragraph + Text strong/code/keyboard 段落组合、Text 9 种 `type`/`mark`/`code`/`keyboard`/`underline`/`delete`/`strong`/`italic` + Link 变体矩阵，以及 5 级 Title (h1-h5) 渲染；从 `antd` 直接 destructure `Typography.Title/Paragraph/Text/Link` 子组件，外层 wrapper 使用本地已 port 的 `Typography`。
- Verification: `pnpm --dir ports/antd exec playwright test --config playwright.config.ts tests/component-e2e/tree.spec.ts tests/component-e2e/tree-select.spec.ts tests/component-e2e/typography.spec.ts --project chromium` passed 7/7.

## Upstream Demo Source Rewrite Batch: Upload Watermark

- Batch: `upload-watermark-real-demo-rewrite`
- `Upload`: 已读取 `components/upload/demo/basic.tsx`、`defaultFileList.tsx`、`drag.tsx`，转写为 `Basic`、`DefaultFileList`、`Drag`，覆盖 `action` 上传按钮 + `Click to Upload` 入口、`defaultFileList` 双文件 `.ant-upload-list-item` 渲染，以及拖拽区域 `.ant-upload-drag` + 提示文案；`Drag` 通过 `r2v(ReactUpload.Dragger)` 包装为 Vue 组件再 `h(Dragger, { children: createElement(...) })`，避免直接把 React element 作为 Vue child 被序列化为 `[object Object]`。
- `Watermark`: 已读取 `components/watermark/demo/basic.tsx`、`multi-line.tsx`、`custom.tsx`，转写为 `Basic`、`MultiLine`、`Image`，覆盖单行/多行 `content` 与 `image` URL 水印；由于 AntD v6 不再渲染 `.ant-watermark` 类名，断言改为 `root.locator('div').first()` 可见 + 内嵌业务文本 `getByText('Vuact Watermark wraps any content')`。
- Verification: `pnpm --dir ports/antd exec playwright test --config playwright.config.ts tests/component-e2e/upload.spec.ts tests/component-e2e/watermark.spec.ts --project chromium` passed 6/6.

## Upstream Demo Source Rewrite Batch: ConfigProvider

- Batch: `config-provider-real-demo-rewrite`
- `ConfigProvider`: 已读取 `components/config-provider/demo/size.tsx`、`theme.tsx`，转写为 `Size`、`Theme`，覆盖 `componentSize` (`small`/`middle`/`large`) 切换驱动 Button/Input/Radio.Group 控件尺寸，以及 `theme={{ token: { colorPrimary } }}` 切换驱动按钮主色；children 全部使用 `antd` 原生 React 组件 `createElement(...)`，因为 Vuact wrapper 的 r2v 组件不能在 React 树里直接 `createElement`（必须在 Vue 上下文）。
- 断言修订：`Size` 中点击 Radio 按钮使用 `root.locator('label.ant-radio-button-wrapper').filter({ hasText: 'Large' }).click()`，避免点击 `getByRole('radio')` 命中实际不可见的 `<input>`。
- Verification: `pnpm --dir ports/antd exec playwright test --config playwright.config.ts tests/component-e2e/config-provider.spec.ts --project chromium` passed 2/2.

## Upstream Demo Source Rewrite Batch: Compositions

- Batch: `compositions-real-demo-rewrite`
- 重写并新增 5 个跨组件组合 stories（每个组件一个文件，存放于 `stories/manual/compositions/**`）：
  - `form-login.stories.tsx`: 覆盖 task 3.1 — Vuact `Form` wrapper + React `Form.Item` + Input/InputNumber/Select/Radio.Group/Checkbox/Button，`onFinish` 通过 Vue `ref` + 状态摘要 `data-testid="form-login-state"` 输出 JSON。
  - `data-table-status.stories.tsx`: 覆盖 task 3.2 — Vuact `Table` wrapper + columns 内 `createElement(ReactTag/ReactBadge/ReactDropdown, ...)`，Dropdown menu onClick 写入 `data-testid="data-table-status-action"`，固定 `pageSize: 5` 以便完整断言 3 个 Badge。
  - `dashboard-card.stories.tsx`: 覆盖 task 3.2 — Vuact `Card` wrapper，`extra`/`children` 全部使用 React 原生 antd 组件 (Tag/Space/Statistic/Progress) `createElement(...)`，避免在 React 树中传入 Vuact 组件。
  - `navigation-shell.stories.tsx`: 覆盖 task 3.3 — Vuact `Breadcrumb` + `Menu`（inline + `selectedKeys`），用纯 Vue flex `div` 取代 `Layout` 嵌套以避免 Layout content + Menu 互嵌时切片不可点击的问题；`onClick` 同步 `selected` ref 输出 `data-testid="navigation-shell-state"`。
  - `feedback-overlay.stories.tsx`: 覆盖 task 3.4 — Vuact `Alert`/`Modal`/`Drawer`/`Popover`/`Popconfirm`/`Tooltip`/`Result`/`Button` 全部 Vue `h(...)` 调用，Modal 内承接 `Result` 子内容，Popconfirm 确认后写入 `confirmed: true` 状态摘要。
- 删除旧的 4 个空壳 `.stories.ts`，并重写 5 个对应 `tests/component-e2e/compositions/*.spec.ts` 用真实交互断言（受控更新 + Locator-based `toContainText` 自动重试）。
- Verification: `pnpm --dir ports/antd exec playwright test --config playwright.config.ts tests/component-e2e/compositions --project chromium` passed 5/5。
