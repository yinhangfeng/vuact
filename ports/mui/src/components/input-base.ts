// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { InputBase as ReactInputBase } from '@mui/material';

export const InputBase = r2v(ReactInputBase, {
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
        (event = { target: { value: undefined } }) =>
          update(event?.target?.value),
    },
  },
});
