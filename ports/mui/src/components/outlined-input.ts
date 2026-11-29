// 该文件由 vuact codegen 生成。
import type { DefineComponent } from 'vue';
import { r2v } from 'vuact';
import { OutlinedInput as ReactOutlinedInput } from '@mui/material';

export const OutlinedInput: DefineComponent<any, any> = r2v(
  ReactOutlinedInput,
  {
    vuePropsTransformConfig: {
      modelValue: 'value',
      'onUpdate:modelValue': {
        prop: 'onChange',
        transform: (update) => (event) => update?.(event?.target?.value),
      },
    },
  }
);
