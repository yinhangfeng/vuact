// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { Tabs as ReactTabs } from '@mui/material';

export const Tabs = r2v(ReactTabs, {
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
