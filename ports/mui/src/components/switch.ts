// 该文件由 vuact codegen 生成。
import type { DefineComponent } from 'vue';
import { r2v } from 'vuact';
import { Switch as ReactSwitch } from '@mui/material';

export const Switch: DefineComponent<any, any> = r2v(ReactSwitch, {
  vuePropsTransformConfig: {
    checked: 'checked',
    'onUpdate:checked': {
      prop: 'onChange',
      transform: (update) => (event) => update?.(event?.target?.checked),
    },
  },
});
