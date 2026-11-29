// 该文件由 vuact codegen 生成。
import type { DefineComponent } from 'vue';
import { r2v } from 'vuact';
import { Checkbox as ReactCheckbox } from '@mui/material';

export const Checkbox: DefineComponent<any, any> = r2v(ReactCheckbox, {
  vuePropsTransformConfig: {
    checked: 'checked',
    'onUpdate:checked': {
      prop: 'onChange',
      transform: (update) => (event) => update?.(event?.target?.checked),
    },
  },
});
