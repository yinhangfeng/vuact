// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { Input as ReactInput } from '@mui/material';

export const Input = r2v(ReactInput, {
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
