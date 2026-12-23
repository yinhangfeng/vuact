// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { Slider as ReactSlider } from '@mui/material';

export const Slider = r2v(ReactSlider, {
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
