// 该文件由 vuact codegen 生成。
import type { DefineComponent } from 'vue';
import { r2v } from 'vuact';
import { Drawer as ReactDrawer } from '@mui/material';

export const Drawer: DefineComponent<any, any> = r2v(ReactDrawer, {
  vuePropsTransformConfig: {
    'onUpdate:open': {
      prop: 'onClose',
      transform: (update) => () => update?.(false),
    },
    open: 'open',
  },
});
