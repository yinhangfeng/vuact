// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { Switch as ReactSwitch } from '@mui/material';

export const Switch = r2v(ReactSwitch, {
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
