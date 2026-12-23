// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { FilledInput as ReactFilledInput } from '@mui/material';

export const FilledInput = r2v(ReactFilledInput, {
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
