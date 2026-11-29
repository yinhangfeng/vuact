// 该文件由 vuact codegen 生成。
import type { DefineComponent } from 'vue';
import { r2v } from 'vuact';
import { FilledInput as ReactFilledInput } from '@mui/material';

export const FilledInput: DefineComponent<any, any> = r2v(ReactFilledInput, {
  vuePropsTransformConfig: {
    modelValue: 'value',
    'onUpdate:modelValue': {
      prop: 'onChange',
      transform: (update) => (event) => update?.(event?.target?.value),
    },
  },
});
