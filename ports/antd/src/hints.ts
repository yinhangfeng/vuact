// 组件桥接 hints：只描述 slots、props transform、子组件等 r2v 覆盖配置。
// 该文件是 codegen 输入，不应被生成的组件 wrapper 在运行时集中读取。
const eventTargetValue = (update) => (event) => update?.(event?.target?.value);
const eventTargetChecked = (update) => (event) =>
  update?.(event?.target?.checked);
const firstArg = (update) => (value) => update?.(value);
const closeToFalse = (update) => () => update?.(false);
const uploadFileList = (update) => (info) => update?.(info?.fileList ?? []);

export default {
  AutoComplete: {
    vuePropsTransformConfig: {
      modelValue: 'value',
      'onUpdate:modelValue': 'onChange',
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
  DatePicker: {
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
  },
  Popover: {
    vuePropsTransformConfig: {
      open: 'open',
      'onUpdate:open': 'onOpenChange',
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
  },
  Rate: {
    vuePropsTransformConfig: {
      modelValue: 'value',
      'onUpdate:modelValue': 'onChange',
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
  },
  Tabs: {
    vuePropsTransformConfig: {
      activeKey: 'activeKey',
      'onUpdate:activeKey': 'onChange',
    },
  },
  TimePicker: {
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
  Upload: {
    vuePropsTransformConfig: {
      fileList: 'fileList',
      'onUpdate:fileList': {
        prop: 'onChange',
        transform: uploadFileList,
      },
    },
  },
};
