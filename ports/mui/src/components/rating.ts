// 该文件由 vuact codegen 生成。
import type { DefineComponent } from 'vue';
import { r2v } from 'vuact';
import { Rating as ReactRating } from '@mui/material';

export const Rating: DefineComponent<any, any> = r2v(ReactRating, {
  vuePropsTransformConfig: {
    modelValue: 'value',
    'onUpdate:modelValue': {
      prop: 'onChange',
      transform: (update) => (_event, value) => update?.(value),
    },
  },
});
