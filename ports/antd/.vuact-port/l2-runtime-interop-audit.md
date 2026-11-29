# AntD L2 Runtime Interop Audit

- Port: `@vuact/antd`
- Scope: `ports/antd/tests/component/**/*.spec.ts`
- Expected failures: 71
- Baseline command: `pnpm --dir ports/antd test:l2`
- Baseline result: 73 files passed, 2 files skipped; 135 passed, 71 expected fail, 2 todo
- Current result: 73 files passed, 2 files skipped; 167 passed, 39 expected fail, 2 todo
- Change: `fix-antd-l2-runtime-it-fails`

## Group Summary

- `rc-util-hooks`: 10 assertions; components: Alert, App, Badge, Button, Collapse, Masonry, Pagination, Splitter, Steps, Timeline
- `overlay-portal`: 16 assertions; components: Drawer, Dropdown, FloatButton, Image, Modal, Popconfirm, Popover, Tooltip, Tour
- `controlled-input`: 11 assertions; components: Checkbox, ColorPicker, Radio, Rate, Segmented, Select, Slider, Switch, Tabs
- `data-complex`: 10 assertions; components: Cascader, Form, Menu, Table, Transfer, Tree, TreeSelect, Upload
- `date-time`: 5 assertions; components: Calendar, DatePicker, TimePicker
- `dom-layout`: 6 assertions; components: Affix, Anchor, BackTop, Carousel, QRCode, Watermark

## Current Remaining Summary

- `rc-util-hooks`: 3 assertions; components: Collapse, Masonry, Splitter
- `overlay-portal`: 14 assertions; components: Drawer, Dropdown, FloatButton, Modal, Popconfirm, Popover, Tooltip, Tour
- `controlled-input`: 11 assertions; components: Checkbox, ColorPicker, Radio, Rate, Segmented, Select, Slider, Switch, Tabs
- `data-complex`: 7 assertions; components: Cascader, Menu, Table, Transfer, Tree, TreeSelect, Upload
- `date-time`: 2 assertions; components: DatePicker, TimePicker
- `dom-layout`: 2 assertions; components: Carousel, QRCode

## Converted In This Change

- `rc-util-hooks`: Alert, App, Badge, Button, Pagination, Steps, Timeline
- `overlay-portal`: Drawer base, Image
- `controlled-input`: Input, InputNumber, AutoComplete base, Mentions, Select base, Checkbox base, Radio base, Rate base, Segmented base, Switch base
- `data-complex`: Form, Upload base, TreeSelect base
- `date-time`: DatePicker base, TimePicker base, Calendar base
- `dom-layout`: Affix, Anchor, BackTop, Watermark
- Root cause fixed or excluded: targeted rc ESM root aliases for motion, steps, pagination, notification, drawer, dialog, form, image, mutate-observer, portal, tour, trigger, resize-observer, input, input-number, select, mentions, checkbox, tabs, switch, slider, segmented, rate, color-picker, cascader, menu, table, tree, tree-select, upload and qrcode; plus jsdom `ResizeObserver` polyfill.

## Representative Commands

- `rc-util-hooks`: `pnpm --dir ports/antd exec vitest --run --config vitest.config.ts tests/component/button.spec.ts --reporter=verbose`
- `overlay-portal`: `pnpm --dir ports/antd exec vitest --run --config vitest.config.ts tests/component/tooltip.spec.ts --reporter=verbose`
- `controlled-input`: `pnpm --dir ports/antd exec vitest --run --config vitest.config.ts tests/component/input.spec.ts --reporter=verbose`
- `data-complex`: `pnpm --dir ports/antd exec vitest --run --config vitest.config.ts tests/component/table.spec.ts --reporter=verbose`
- `date-time`: `pnpm --dir ports/antd exec vitest --run --config vitest.config.ts tests/component/date-picker.spec.ts --reporter=verbose`
- `dom-layout`: `pnpm --dir ports/antd exec vitest --run --config vitest.config.ts tests/component/affix.spec.ts --reporter=verbose`

## Expected Failure Index

### rc-util-hooks

- `collapse.spec.ts:L11` `Collapse`: 使用上游 demo/docs 语义挂载并渲染核心内容
- `masonry.spec.ts:L11` `Masonry`: 使用上游 demo/docs 语义挂载并渲染核心内容
- `splitter.spec.ts:L11` `Splitter`: 使用上游 demo/docs 语义挂载并渲染核心内容

### overlay-portal

- `drawer.spec.ts:L29` `Drawer`: 映射 Vue 侧 open 更新语义
- `dropdown.spec.ts:L11` `Dropdown`: 使用上游 demo/docs 语义挂载并渲染核心内容
- `dropdown.spec.ts:L22` `Dropdown`: 映射 Vue 侧 open 更新语义
- `float-button.spec.ts:L11` `FloatButton`: 使用上游 demo/docs 语义挂载并渲染核心内容
- `modal.spec.ts:L11` `Modal`: 使用上游 demo/docs 语义挂载并渲染核心内容
- `modal.spec.ts:L25` `Modal`: 映射 Vue 侧 open 更新语义
- `popconfirm.spec.ts:L11` `Popconfirm`: 使用上游 demo/docs 语义挂载并渲染核心内容
- `popconfirm.spec.ts:L23` `Popconfirm`: 映射 Vue 侧 open 更新语义
- `popover.spec.ts:L11` `Popover`: 使用上游 demo/docs 语义挂载并渲染核心内容
- `popover.spec.ts:L23` `Popover`: 映射 Vue 侧 open 更新语义
- `tooltip.spec.ts:L11` `Tooltip`: 使用上游 demo/docs 语义挂载并渲染核心内容
- `tooltip.spec.ts:L23` `Tooltip`: 映射 Vue 侧 open 更新语义
- `tour.spec.ts:L11` `Tour`: 使用上游 demo/docs 语义挂载并渲染核心内容
- `tour.spec.ts:L22` `Tour`: 映射 Vue 侧 open 更新语义

### controlled-input

- `checkbox.spec.ts:L22` `Checkbox`: 映射 Vue 侧 checked 更新语义
- `color-picker.spec.ts:L11` `ColorPicker`: 使用上游 demo/docs 语义挂载并渲染核心内容
- `radio.spec.ts:L22` `Radio`: 映射 Vue 侧 checked 更新语义
- `rate.spec.ts:L22` `Rate`: 映射 Vue 侧 modelValue 更新语义
- `segmented.spec.ts:L25` `Segmented`: 映射 Vue 侧 modelValue 更新语义
- `select.spec.ts:L25` `Select`: 映射 Vue 侧 modelValue 更新语义
- `slider.spec.ts:L11` `Slider`: 使用上游 demo/docs 语义挂载并渲染核心内容
- `slider.spec.ts:L21` `Slider`: 映射 Vue 侧 modelValue 更新语义
- `switch.spec.ts:L23` `Switch`: 映射 Vue 侧 checked 更新语义
- `tabs.spec.ts:L11` `Tabs`: 使用上游 demo/docs 语义挂载并渲染核心内容
- `tabs.spec.ts:L22` `Tabs`: 映射 Vue 侧 activeKey 更新语义

### data-complex

- `cascader.spec.ts:L11` `Cascader`: 使用上游 demo/docs 语义挂载并渲染核心内容
- `menu.spec.ts:L11` `Menu`: 使用上游 demo/docs 语义挂载并渲染核心内容
- `table.spec.ts:L11` `Table`: 使用上游 demo/docs 语义挂载并渲染核心内容
- `transfer.spec.ts:L11` `Transfer`: 使用上游 demo/docs 语义挂载并渲染核心内容
- `tree-select.spec.ts:L28` `TreeSelect`: 映射 Vue 侧 modelValue 更新语义
- `tree.spec.ts:L11` `Tree`: 使用上游 demo/docs 语义挂载并渲染核心内容
- `upload.spec.ts:L22` `Upload`: 映射 Vue 侧 fileList 更新语义

### date-time

- `date-picker.spec.ts:L21` `DatePicker`: 映射 Vue 侧 modelValue 更新语义
- `time-picker.spec.ts:L21` `TimePicker`: 映射 Vue 侧 modelValue 更新语义

### dom-layout

- `carousel.spec.ts:L11` `Carousel`: 使用上游 demo/docs 语义挂载并渲染核心内容
- `qrcode.spec.ts:L11` `QRCode`: 使用上游 demo/docs 语义挂载并渲染核心内容
