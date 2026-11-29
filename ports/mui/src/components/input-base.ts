// 该文件由 vuact codegen 生成。
import type { DefineComponent } from 'vue';
import { r2v } from 'vuact';
import { InputBase as ReactInputBase } from '@mui/material';

export const InputBase: DefineComponent<any, any> = r2v(ReactInputBase, {
  vuePropsTransformConfig: {
    modelValue: 'value',
    'onUpdate:modelValue': {
      prop: 'onChange',
      transform: (update) => (event) => update?.(event?.target?.value),
    },
  },
});
