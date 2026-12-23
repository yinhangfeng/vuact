// 组件桥接 hints：只描述 slots、props transform、子组件等 r2v 覆盖配置。
// 该文件是 codegen 输入，不应被生成的组件 wrapper 在运行时集中读取。
const eventTargetValue =
  (update = Function.prototype) =>
  (event = { target: { value: undefined } }) =>
    update(event?.target?.value);
const eventTargetChecked =
  (update = Function.prototype) =>
  (event = { target: { checked: undefined } }) =>
    update(event?.target?.checked);
const secondArg =
  (update = Function.prototype) =>
  (_event = undefined, value = undefined) =>
    update(value);
const closeToFalse =
  (update = Function.prototype) =>
  () =>
    update(false);

const closeDrivenOpen = (componentName = '') => ({
  slotsTransformConfig: {
    default: { transformVNode: true },
  },
  vuePropsTransformConfig: {
    open: 'open',
    'onUpdate:open': {
      prop: 'onClose',
      transform: closeToFalse,
    },
  },
  meta: {
    review: [
      {
        kind: 'non-standard-open-event',
        reason: `${componentName} 使用 onClose 表达关闭意图，不是标准 open/onOpenChange 受控回调。`,
      },
    ],
  },
});

export default {
  Autocomplete: {
    smoke: {
      imports: `import { vNodeToElement } from 'vuact';`,
      props: `{ options: ['The Godfather', 'Pulp Fiction'], renderInput: (params: any) => vNodeToElement(<portExports.TextField {...params} label="Movie" />) }`,
    },
    vuePropsTransformConfig: {
      modelValue: 'value',
      'onUpdate:modelValue': {
        prop: 'onChange',
        transform: secondArg,
      },
    },
    meta: {
      review: [
        {
          kind: 'multi-arg-change-event',
          reason:
            'Autocomplete 的 onChange 接收 event、value、reason、details，多参数语义需人工确认。',
        },
      ],
    },
  },
  Checkbox: {
    vuePropsTransformConfig: {
      checked: 'checked',
      'onUpdate:checked': {
        prop: 'onChange',
        transform: eventTargetChecked,
      },
    },
  },
  Dialog: closeDrivenOpen('Dialog'),
  Drawer: closeDrivenOpen('Drawer'),
  FilledInput: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
    vuePropsTransformConfig: {
      modelValue: 'value',
      'onUpdate:modelValue': {
        prop: 'onChange',
        transform: eventTargetValue,
      },
    },
  },
  Input: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
    vuePropsTransformConfig: {
      modelValue: 'value',
      'onUpdate:modelValue': {
        prop: 'onChange',
        transform: eventTargetValue,
      },
    },
  },
  InputBase: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
    vuePropsTransformConfig: {
      modelValue: 'value',
      'onUpdate:modelValue': {
        prop: 'onChange',
        transform: eventTargetValue,
      },
    },
  },
  Menu: closeDrivenOpen('Menu'),
  Modal: {
    ...closeDrivenOpen('Modal'),
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
    smoke: {
      children: `<portExports.Box>Modal content</portExports.Box>`,
    },
  },
  NativeSelect: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
    vuePropsTransformConfig: {
      modelValue: 'value',
      'onUpdate:modelValue': {
        prop: 'onChange',
        transform: eventTargetValue,
      },
    },
  },
  OutlinedInput: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
    vuePropsTransformConfig: {
      modelValue: 'value',
      'onUpdate:modelValue': {
        prop: 'onChange',
        transform: eventTargetValue,
      },
    },
  },
  Pagination: {
    vuePropsTransformConfig: {
      page: 'page',
      'onUpdate:page': {
        prop: 'onChange',
        transform: secondArg,
      },
    },
  },
  Popover: closeDrivenOpen('Popover'),
  Radio: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
    vuePropsTransformConfig: {
      checked: 'checked',
      'onUpdate:checked': {
        prop: 'onChange',
        transform: eventTargetChecked,
      },
    },
  },
  Rating: {
    vuePropsTransformConfig: {
      modelValue: 'value',
      'onUpdate:modelValue': {
        prop: 'onChange',
        transform: secondArg,
      },
    },
  },
  Select: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
    vuePropsTransformConfig: {
      modelValue: 'value',
      'onUpdate:modelValue': {
        prop: 'onChange',
        transform: eventTargetValue,
      },
    },
  },
  Slider: {
    smoke: {
      modelValues: { modelValue: [50, 70] },
    },
    vuePropsTransformConfig: {
      modelValue: 'value',
      'onUpdate:modelValue': {
        prop: 'onChange',
        transform: secondArg,
      },
    },
  },
  Snackbar: closeDrivenOpen('Snackbar'),
  SpeedDial: {
    ...closeDrivenOpen('SpeedDial'),
    smoke: {
      imports: `import { vNodeToElement } from 'vuact';`,
      props: `{ ariaLabel: 'Actions', icon: vNodeToElement(<portExports.SpeedDialIcon />) }`,
    },
  },
  Switch: {
    vuePropsTransformConfig: {
      checked: 'checked',
      'onUpdate:checked': {
        prop: 'onChange',
        transform: eventTargetChecked,
      },
    },
  },
  Tabs: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
    vuePropsTransformConfig: {
      modelValue: 'value',
      'onUpdate:modelValue': {
        prop: 'onChange',
        transform: secondArg,
      },
    },
  },
  TextField: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
    vuePropsTransformConfig: {
      modelValue: 'value',
      'onUpdate:modelValue': {
        prop: 'onChange',
        transform: eventTargetValue,
      },
    },
  },
  ToggleButtonGroup: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
    vuePropsTransformConfig: {
      modelValue: 'value',
      'onUpdate:modelValue': {
        prop: 'onChange',
        transform: secondArg,
      },
    },
  },
  Tooltip: closeDrivenOpen('Tooltip'),
  Accordion: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
    smoke: {
      children: `<portExports.AccordionSummary><span>Summary</span></portExports.AccordionSummary><portExports.AccordionDetails><span>Details</span></portExports.AccordionDetails>`,
    },
  },
  AccordionActions: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  AccordionDetails: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  AccordionSummary: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  Alert: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  AlertTitle: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  AppBar: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  AvatarGroup: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  Box: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  Breadcrumbs: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  Button: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  ButtonBase: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  ButtonGroup: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  Card: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  CardActionArea: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  CardActions: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  CardContent: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  CardHeader: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  CardMedia: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  Chip: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  Collapse: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  Container: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  DialogActions: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  DialogContent: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  DialogContentText: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  DialogTitle: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  Divider: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  Fab: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  FormControl: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  FormControlLabel: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
    smoke: {
      imports: `import { vNodeToElement } from 'vuact';`,
      props: `{ control: vNodeToElement(<portExports.Checkbox />) }`,
      children: `<span>Label</span>`,
    },
  },
  FormGroup: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  FormHelperText: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  FormLabel: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  Grid: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  Icon: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  IconButton: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  ImageList: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  ImageListItem: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  ImageListItemBar: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  InputAdornment: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  InputLabel: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  Link: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  List: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  ListItem: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  ListItemAvatar: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  ListItemButton: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  ListItemIcon: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  ListItemSecondaryAction: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  ListItemText: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  ListSubheader: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  MenuItem: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
    smoke: {
      wrap: ['MenuList'],
      children: `<portExports.Typography>Menu item</portExports.Typography>`,
    },
  },
  MenuList: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  Paper: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  RadioGroup: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  ScopedCssBaseline: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  SnackbarContent: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  Stack: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  Step: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  StepButton: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  StepContent: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  StepLabel: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  Stepper: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  SvgIcon: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  SwipeableDrawer: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  Tab: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
    smoke: {
      wrap: ['Tabs'],
      props: `{ label: 'Tab', value: 0 }`,
    },
  },
  Table: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  TableBody: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  TableCell: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  TableContainer: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  TableFooter: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  TableHead: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  TableRow: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  TableSortLabel: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  ToggleButton: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  Toolbar: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  Typography: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  Unstable_TrapFocus: {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
    smoke: {
      props: `{ open: true }`,
      children: `<portExports.Paper><portExports.Button>Focusable button</portExports.Button></portExports.Paper>`,
    },
  },
  BottomNavigation: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  ClickAwayListener: {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
    smoke: {
      children: `<portExports.Paper>Click away content</portExports.Paper>`,
    },
  },
  Fade: {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
    smoke: {
      props: `{ in: true }`,
      children: `<portExports.Paper>Transition content</portExports.Paper>`,
    },
  },
  Grow: {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
    smoke: {
      props: `{ in: true }`,
      children: `<portExports.Paper>Transition content</portExports.Paper>`,
    },
  },
  Slide: {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
    smoke: {
      props: `{ in: true, direction: 'up' }`,
      children: `<portExports.Paper>Transition content</portExports.Paper>`,
    },
  },
  Zoom: {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
    smoke: {
      props: `{ in: true }`,
      children: `<portExports.Paper>Transition content</portExports.Paper>`,
    },
  },
  TablePaginationActions: {
    smoke: {
      props: `{ count: 10, page: 0, rowsPerPage: 5, onPageChange: () => {}, getItemAriaLabel: () => '' }`,
    },
  },
};
