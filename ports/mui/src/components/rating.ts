// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { Rating as ReactRating } from '@mui/material';

export const Rating = r2v(ReactRating, {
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
