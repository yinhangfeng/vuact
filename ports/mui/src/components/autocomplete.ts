// 该文件由 vuact codegen 生成。
import type { DefineComponent } from 'vue';
import { r2v } from 'vuact';
import { Autocomplete as ReactAutocomplete } from '@mui/material';

export const Autocomplete: DefineComponent<any, any> = r2v(ReactAutocomplete, {
  vuePropsTransformConfig: {
    modelValue: 'value',
    'onUpdate:modelValue': {
      prop: 'onChange',
      transform: (update) => (_event, value) => update?.(value),
    },
  },
});
