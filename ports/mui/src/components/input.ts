// 该文件由 vuact codegen 生成。
import type { DefineComponent } from 'vue';
import { r2v } from 'vuact';
import { Input as ReactInput } from '@mui/material';

export const Input: DefineComponent<any, any> = r2v(ReactInput, {
  vuePropsTransformConfig: {
    modelValue: 'value',
    'onUpdate:modelValue': {
      prop: 'onChange',
      transform: (update) => (event) => update?.(event?.target?.value),
    },
  },
});
