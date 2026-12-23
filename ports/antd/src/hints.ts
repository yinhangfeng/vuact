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
const firstArg =
  (update = Function.prototype) =>
  (value = undefined) =>
    update(value);
const closeToFalse =
  (update = Function.prototype) =>
  () =>
    update(false);
const uploadFileList =
  (update = Function.prototype) =>
  (info = { fileList: [] }) =>
    update(info?.fileList ?? []);

export default {
  Affix: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  Alert: {
    slotsTransformConfig: {
      action: { elementProp: true, transformVNode: true },
    },
  },
  AvatarGroup: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  App: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  AutoComplete: {
    vuePropsTransformConfig: {
      modelValue: 'value',
      'onUpdate:modelValue': 'onChange',
    },
  },
  BackTop: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  Badge: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  BorderBeam: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  Button: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  Card: {
    slotsTransformConfig: {
      extra: { elementProp: true, transformVNode: true },
      default: { transformVNode: true },
    },
  },
  Carousel: {
    slotsTransformConfig: {
      default: { transformVNode: true },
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
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  Col: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  ConfigProvider: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  Divider: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  Row: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  DatePicker: {
    smoke: {
      imports: `import dayjs from 'dayjs';`,
      modelExpressions: {
        modelValue: {
          initial: `dayjs('2026-01-01')`,
          updated: `dayjs('2026-02-02')`,
          stateText: `value.value?.format('YYYY-MM')`,
          expectedText: '2026-02',
        },
      },
    },
    vuePropsTransformConfig: {
      modelValue: 'value',
      'onUpdate:modelValue': {
        prop: 'onChange',
        transform: firstArg,
      },
    },
  },
  Drawer: {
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
          reason:
            'Drawer 使用 onClose 表达关闭意图，不是标准 open/onOpenChange 受控回调。',
        },
      ],
    },
  },
  Dropdown: {
    vuePropsTransformConfig: {
      open: 'open',
      'onUpdate:open': 'onOpenChange',
    },
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  },
  Empty: {
    slotsTransformConfig: {
      description: { elementProp: true, transformVNode: true },
      default: { transformVNode: true },
    },
  },
  Flex: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  FloatButton: {
    slotsTransformConfig: {
      icon: { elementProp: true, transformVNode: true },
    },
  },
  Form: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  Input: {
    vuePropsTransformConfig: {
      modelValue: 'value',
      'onUpdate:modelValue': {
        prop: 'onChange',
        transform: eventTargetValue,
      },
    },
  },
  InputNumber: {
    vuePropsTransformConfig: {
      modelValue: 'value',
      'onUpdate:modelValue': 'onChange',
    },
  },
  Layout: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  LayoutFooter: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  LayoutContent: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  LayoutHeader: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  LayoutSider: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  Mentions: {
    vuePropsTransformConfig: {
      modelValue: 'value',
      'onUpdate:modelValue': 'onChange',
    },
  },
  Modal: {
    vuePropsTransformConfig: {
      open: 'open',
      'onUpdate:open': {
        prop: 'onCancel',
        transform: closeToFalse,
      },
    },
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
    meta: {
      review: [
        {
          kind: 'non-standard-open-event',
          reason:
            'Modal 使用 onCancel 表达关闭意图，不是标准 open/onOpenChange 受控回调。',
        },
      ],
    },
  },
  Popconfirm: {
    vuePropsTransformConfig: {
      open: 'open',
      'onUpdate:open': 'onOpenChange',
    },
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  Popover: {
    vuePropsTransformConfig: {
      open: 'open',
      'onUpdate:open': 'onOpenChange',
    },
    slotsTransformConfig: {
      content: { elementProp: true, transformVNode: true },
      default: { transformVNode: true },
    },
  },
  Space: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  Spin: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  Splitter: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  SplitterPanel: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  Tag: {
    slotsTransformConfig: {
      closeIcon: { elementProp: true, transformVNode: true },
      default: { transformVNode: true },
      icon: { elementProp: true, transformVNode: true },
    },
  },
  Radio: {
    vuePropsTransformConfig: {
      checked: 'checked',
      'onUpdate:checked': {
        prop: 'onChange',
        transform: eventTargetChecked,
      },
    },
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  Rate: {
    vuePropsTransformConfig: {
      modelValue: 'value',
      'onUpdate:modelValue': 'onChange',
    },
  },
  Result: {
    slotsTransformConfig: {
      extra: { elementProp: true, transformVNode: true },
    },
  },
  Segmented: {
    vuePropsTransformConfig: {
      modelValue: 'value',
      'onUpdate:modelValue': 'onChange',
    },
  },
  Select: {
    vuePropsTransformConfig: {
      modelValue: 'value',
      'onUpdate:modelValue': {
        prop: 'onChange',
        transform: firstArg,
      },
    },
  },
  Skeleton: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  Slider: {
    vuePropsTransformConfig: {
      modelValue: 'value',
      'onUpdate:modelValue': 'onChange',
    },
  },
  Switch: {
    vuePropsTransformConfig: {
      checked: 'checked',
      'onUpdate:checked': 'onChange',
    },
    slotsTransformConfig: {
      checkedChildren: { elementProp: true, transformVNode: true },
      unCheckedChildren: { elementProp: true, transformVNode: true },
    },
  },
  Tabs: {
    vuePropsTransformConfig: {
      activeKey: 'activeKey',
      'onUpdate:activeKey': 'onChange',
    },
  },
  TimePicker: {
    smoke: {
      imports: `import dayjs from 'dayjs';`,
      modelExpressions: {
        modelValue: {
          initial: `dayjs('2026-01-01 08:00:00')`,
          updated: `dayjs('2026-01-01 09:00:00')`,
          stateText: `value.value?.format('HH:mm')`,
          expectedText: '09:00',
        },
      },
    },
    vuePropsTransformConfig: {
      modelValue: 'value',
      'onUpdate:modelValue': {
        prop: 'onChange',
        transform: firstArg,
      },
    },
  },
  Tooltip: {
    vuePropsTransformConfig: {
      open: 'open',
      'onUpdate:open': 'onOpenChange',
    },
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  Tour: {
    vuePropsTransformConfig: {
      open: 'open',
      'onUpdate:open': 'onOpenChange',
    },
  },
  TreeSelect: {
    vuePropsTransformConfig: {
      modelValue: 'value',
      'onUpdate:modelValue': {
        prop: 'onChange',
        transform: firstArg,
      },
    },
  },
  Typography: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  TypographyLink: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  TypographyParagraph: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  TypographyText: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  TypographyTitle: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  Upload: {
    smoke: {
      modelValues: {
        fileList: [[], [{ uid: '1', name: 'a.txt' }]],
      },
    },
    vuePropsTransformConfig: {
      fileList: 'fileList',
      'onUpdate:fileList': {
        prop: 'onChange',
        transform: uploadFileList,
      },
    },
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  UploadDragger: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
  Watermark: {
    slotsTransformConfig: {
      default: { transformVNode: true },
    },
  },
};
