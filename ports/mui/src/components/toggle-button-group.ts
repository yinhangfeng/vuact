// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { ToggleButtonGroup as ReactToggleButtonGroup } from '@mui/material';

export const ToggleButtonGroup = r2v(ReactToggleButtonGroup, {
  slotsTransformConfig: {
    default: {
      transformVNode: true,
    },
  },
  vuePropsTransformConfig: {
    modelValue: 'value',
    'onUpdate:modelValue': {
      prop: 'onChange',
      transform:
        (update = Function.prototype) =>
        (_event = undefined, value = undefined) =>
          update(value),
    },
  },
});
