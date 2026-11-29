// 组件桥接 hints：只描述 slots、props transform、子组件等 r2v 覆盖配置。
// 该文件是 codegen 输入，不应被生成的组件 wrapper 在运行时集中读取。
const eventTargetValue = (update) => (event) => update?.(event?.target?.value);
const eventTargetChecked = (update) => (event) =>
  update?.(event?.target?.checked);
const secondArg = (update) => (_event, value) => update?.(value);
const closeToFalse = (update) => () => update?.(false);

const closeDrivenOpen = (componentName) => ({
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
    vuePropsTransformConfig: {
      modelValue: 'value',
      'onUpdate:modelValue': {
        prop: 'onChange',
        transform: eventTargetValue,
      },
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
  InputBase: {
    vuePropsTransformConfig: {
      modelValue: 'value',
      'onUpdate:modelValue': {
        prop: 'onChange',
        transform: eventTargetValue,
      },
    },
  },
  Menu: closeDrivenOpen('Menu'),
  Modal: closeDrivenOpen('Modal'),
  NativeSelect: {
    vuePropsTransformConfig: {
      modelValue: 'value',
      'onUpdate:modelValue': {
        prop: 'onChange',
        transform: eventTargetValue,
      },
    },
  },
  OutlinedInput: {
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
    vuePropsTransformConfig: {
      modelValue: 'value',
      'onUpdate:modelValue': {
        prop: 'onChange',
        transform: eventTargetValue,
      },
    },
  },
  Slider: {
    vuePropsTransformConfig: {
      modelValue: 'value',
      'onUpdate:modelValue': {
        prop: 'onChange',
        transform: secondArg,
      },
    },
  },
  Snackbar: closeDrivenOpen('Snackbar'),
  SpeedDial: closeDrivenOpen('SpeedDial'),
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
    vuePropsTransformConfig: {
      modelValue: 'value',
      'onUpdate:modelValue': {
        prop: 'onChange',
        transform: secondArg,
      },
    },
  },
  TextField: {
    vuePropsTransformConfig: {
      modelValue: 'value',
      'onUpdate:modelValue': {
        prop: 'onChange',
        transform: eventTargetValue,
      },
    },
  },
  ToggleButtonGroup: {
    vuePropsTransformConfig: {
      modelValue: 'value',
      'onUpdate:modelValue': {
        prop: 'onChange',
        transform: secondArg,
      },
    },
  },
  Tooltip: closeDrivenOpen('Tooltip'),
};
