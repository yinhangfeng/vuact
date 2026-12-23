// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { Drawer as ReactDrawer } from '@mui/material';

export const Drawer = r2v(ReactDrawer, {
  slotsTransformConfig: {
    default: {
      transformVNode: true,
    },
  },
  vuePropsTransformConfig: {
    'onUpdate:open': {
      prop: 'onClose',
      transform:
        (update = Function.prototype) =>
        () =>
          update(false),
    },
    open: 'open',
  },
});
