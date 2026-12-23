// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { Radio as ReactRadio } from '@mui/material';

export const Radio = r2v(ReactRadio, {
  slotsTransformConfig: {
    default: {
      transformVNode: true,
    },
  },
  vuePropsTransformConfig: {
    checked: 'checked',
    'onUpdate:checked': {
      prop: 'onChange',
      transform:
        (update = Function.prototype) =>
        (event = { target: { checked: undefined } }) =>
          update(event?.target?.checked),
    },
  },
});
