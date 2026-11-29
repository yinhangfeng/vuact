// 该文件由 vuact codegen 生成。
import type { DefineComponent } from 'vue';
import { r2v } from 'vuact';
import { TextField as ReactTextField } from '@mui/material';

export const TextField: DefineComponent<any, any> = r2v(ReactTextField, {
  vuePropsTransformConfig: {
    modelValue: 'value',
    'onUpdate:modelValue': {
      prop: 'onChange',
      transform: (update) => (event) => update?.(event?.target?.value),
    },
  },
});
