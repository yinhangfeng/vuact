// 该文件由 vuact codegen 生成。
import type { DefineComponent } from 'vue';
import { r2v } from 'vuact';
import { Menu as ReactMenu } from '@mui/material';

export const Menu: DefineComponent<any, any> = r2v(ReactMenu, {
  vuePropsTransformConfig: {
    'onUpdate:open': {
      prop: 'onClose',
      transform: (update) => () => update?.(false),
    },
    open: 'open',
  },
});
