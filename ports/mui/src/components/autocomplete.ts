// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { Autocomplete as ReactAutocomplete } from '@mui/material';

export const Autocomplete = r2v(ReactAutocomplete, {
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
