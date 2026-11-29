// 该文件由 vuact codegen 生成。
import type { DefineComponent } from 'vue';
import { r2v } from 'vuact';
import { NativeSelect as ReactNativeSelect } from '@mui/material';

export const NativeSelect: DefineComponent<any, any> = r2v(ReactNativeSelect, {
  vuePropsTransformConfig: {
    modelValue: 'value',
    'onUpdate:modelValue': {
      prop: 'onChange',
      transform: (update) => (event) => update?.(event?.target?.value),
    },
  },
});
