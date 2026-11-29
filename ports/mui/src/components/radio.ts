// 该文件由 vuact codegen 生成。
import type { DefineComponent } from 'vue';
import { r2v } from 'vuact';
import { Radio as ReactRadio } from '@mui/material';

export const Radio: DefineComponent<any, any> = r2v(ReactRadio, {
  vuePropsTransformConfig: {
    checked: 'checked',
    'onUpdate:checked': {
      prop: 'onChange',
      transform: (update) => (event) => update?.(event?.target?.checked),
    },
  },
});
