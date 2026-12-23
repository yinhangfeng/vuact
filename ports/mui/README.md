# @vuact/mui

React UI 库 `@mui/material` 的 Vuact 适配包。

## 状态

- 当前处于 Beta 适配阶段，首轮覆盖 `@mui/material` 主入口。
- 主入口 `. 支持 130 个组件 wrapper 和 335 个 re-export。
- Deep import 首轮暂不暴露，共 154 个 `unsupported-temporary` 项。
- review case 共 9 个，主要来自多参数回调和 `onClose` 驱动的 open 语义。
- known-diff 共 1 个，记录首轮无法安全直连的根入口样式工具。
- 可视化验收入口使用 Storybook，不再使用 playground。

## 使用范围

- 支持：从 `@vuact/mui` 主入口导入组件、hooks、工具函数、类名对象和 theme 工具。
- 暂不支持：`@vuact/mui/Button`、`@vuact/mui/styles` 等 deep import 入口。
- 暂不包含：`@mui/icons-material`、`@mui/lab`、MUI X 与其他 MUI 家族包。
- 样式依赖：MUI 默认 Emotion 样式引擎需要消费方安装 `@emotion/react` 与 `@emotion/styled`。
- 临时差异：用户暂时不能从 `@vuact/mui` 根入口导入 `css`、`keyframes`、`styled`，需继续从 MUI 样式入口使用。

## Storybook

`stories/generated/` 由 codegen 生成全组件 stories；`stories/manual/` 按 MUI v9.6.0 官方文档站点同步 Components 文档 demo，并由 `tests/visual/` 负责 Storybook 与 Vuact runtime 的 L3 验收。

- 文档对齐覆盖：512 个官方 Components 核心 demo（511 个自动转写 + 手写 `material-icons/SearchIcons`），另附 `CSS Baseline` 与 `InitColorSchemeScript` 两个页面级 story，共 515 个 Storybook story。
- 已知边界：`SearchIcons` 使用本地 156 个 Vue 图标组件目录，未打包 `@mui/icons-material` 全量图标；`InitColorSchemeScript` 以官方用法代码片段展示，不在 Storybook 文档 iframe 中注入脚本；`DataTable` 显式设置 `height={400}` 以避免 DataGrid 首次挂载测量警告。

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

## 组件 wrapper

- Accordion
- AccordionActions
- AccordionDetails
- AccordionSummary
- Alert
- AlertTitle
- AppBar
- Autocomplete
- Avatar
- AvatarGroup
- Backdrop
- Badge
- BottomNavigation
- BottomNavigationAction
- Box
- Breadcrumbs
- Button
- ButtonBase
- ButtonGroup
- Card
- CardActionArea
- CardActions
- CardContent
- CardHeader
- CardMedia
- Checkbox
- Chip
- CircularProgress
- ClickAwayListener
- Collapse
- Container
- CssBaseline
- Dialog
- DialogActions
- DialogContent
- DialogContentText
- DialogTitle
- Divider
- Drawer
- Fab
- Fade
- FilledInput
- FormControl
- FormControlLabel
- FormGroup
- FormHelperText
- FormLabel
- GlobalStyles
- Grid
- Grow
- Icon
- IconButton
- ImageList
- ImageListItem
- ImageListItemBar
- InitColorSchemeScript
- Input
- InputAdornment
- InputBase
- InputLabel
- LinearProgress
- Link
- List
- ListItem
- ListItemAvatar
- ListItemButton
- ListItemIcon
- ListItemSecondaryAction
- ListItemText
- ListSubheader
- Menu
- MenuItem
- MenuList
- MobileStepper
- Modal
- NativeSelect
- NoSsr
- OutlinedInput
- Pagination
- PaginationItem
- Paper
- Popover
- Popper
- Portal
- Radio
- RadioGroup
- Rating
- ScopedCssBaseline
- Select
- Skeleton
- Slide
- Slider
- Snackbar
- SnackbarContent
- SpeedDial
- SpeedDialAction
- SpeedDialIcon
- Stack
- Step
- StepButton
- StepConnector
- StepContent
- StepIcon
- StepLabel
- Stepper
- SvgIcon
- SwipeableDrawer
- Switch
- Tab
- TabScrollButton
- Table
- TableBody
- TableCell
- TableContainer
- TableFooter
- TableHead
- TablePagination
- TablePaginationActions
- TableRow
- TableSortLabel
- Tabs
- TextField
- TextareaAutosize
- ToggleButton
- ToggleButtonGroup
- Toolbar
- Tooltip
- Typography
- Unstable_TrapFocus
- Zoom

## Review Cases

- Autocomplete: Autocomplete 的 onChange 接收 event、value、reason、details，多参数语义需人工确认。
- Dialog: Dialog 使用 onClose 表达关闭意图，不是标准 open/onOpenChange 受控回调。
- Drawer: Drawer 使用 onClose 表达关闭意图，不是标准 open/onOpenChange 受控回调。
- Menu: Menu 使用 onClose 表达关闭意图，不是标准 open/onOpenChange 受控回调。
- Modal: Modal 使用 onClose 表达关闭意图，不是标准 open/onOpenChange 受控回调。
- Popover: Popover 使用 onClose 表达关闭意图，不是标准 open/onOpenChange 受控回调。
- Snackbar: Snackbar 使用 onClose 表达关闭意图，不是标准 open/onOpenChange 受控回调。
- SpeedDial: SpeedDial 使用 onClose 表达关闭意图，不是标准 open/onOpenChange 受控回调。
- Tooltip: Tooltip 使用 onClose 表达关闭意图，不是标准 open/onOpenChange 受控回调。

## Unsupported

- 以下 deep import 均为 `unsupported-temporary`，原因：当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Accordion: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./AccordionActions: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./AccordionDetails: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./AccordionSummary: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Alert: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./AlertTitle: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./AppBar: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Autocomplete: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Avatar: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./AvatarGroup: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Backdrop: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Badge: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./BottomNavigation: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./BottomNavigationAction: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Box: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Breadcrumbs: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Button: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./ButtonBase: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./ButtonBase/TouchRipple: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./ButtonGroup: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Card: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./CardActionArea: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./CardActions: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./CardContent: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./CardHeader: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./CardMedia: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Checkbox: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Chip: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./CircularProgress: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./className: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./ClickAwayListener: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Collapse: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./colors: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Container: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./CssBaseline: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./darkScrollbar: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./DefaultPropsProvider: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Dialog: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./DialogActions: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./DialogContent: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./DialogContentText: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./DialogTitle: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Divider: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Drawer: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Fab: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Fade: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./FilledInput: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./FormControl: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./FormControlLabel: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./FormGroup: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./FormHelperText: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./FormLabel: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./generateUtilityClass: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./generateUtilityClasses: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./GlobalStyles: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Grid: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Grow: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Icon: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./IconButton: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./ImageList: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./ImageListItem: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./ImageListItemBar: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./InitColorSchemeScript: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Input: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./InputAdornment: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./InputBase: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./InputLabel: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./internal: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./LinearProgress: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Link: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./List: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./ListItem: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./ListItemAvatar: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./ListItemButton: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./ListItemIcon: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./ListItemSecondaryAction: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./ListItemText: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./ListSubheader: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./locale: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Menu: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./MenuItem: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./MenuList: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./MobileStepper: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Modal: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./NativeSelect: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./NoSsr: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./OutlinedInput: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./OverridableComponent: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Pagination: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./PaginationItem: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Paper: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./PigmentContainer: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./PigmentGrid: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./PigmentStack: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Popover: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Popper: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Portal: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Radio: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./RadioGroup: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Rating: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./ScopedCssBaseline: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Select: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Skeleton: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Slide: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Slider: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Snackbar: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./SnackbarContent: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./SpeedDial: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./SpeedDialAction: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./SpeedDialIcon: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Stack: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Step: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./StepButton: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./StepConnector: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./StepContent: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./StepIcon: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./StepLabel: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Stepper: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./styles: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./SvgIcon: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./SwipeableDrawer: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Switch: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Tab: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Table: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./TableBody: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./TableCell: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./TableContainer: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./TableFooter: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./TableHead: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./TablePagination: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./TablePaginationActions: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./TableRow: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./TableSortLabel: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Tabs: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./TabScrollButton: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./TextareaAutosize: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./TextField: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./themeCssVarsAugmentation: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./themeDensityAugmentation: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./ToggleButton: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./ToggleButtonGroup: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Toolbar: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Tooltip: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./transitions: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Typography: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Unstable_TrapFocus: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./useAutocomplete: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./useLazyRipple: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./useMediaQuery: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./usePagination: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./useScrollTrigger: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./utils: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./version: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./zero-styled: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。
- ./Zoom: 当前阶段只支持主入口导出；非主入口 deep import 需要后续逐入口完成 r2v 分析后再支持。

## Known Diff

- root-style-helpers: `css`、`keyframes`、`styled` 从 `@mui/material` 根入口直连 re-export 时会在 Vite Storybook iframe 中触发运行时缺失。；影响：用户暂时不能从 `@vuact/mui` 根入口导入 `css`、`keyframes`、`styled`，需继续从 MUI 样式入口使用。
