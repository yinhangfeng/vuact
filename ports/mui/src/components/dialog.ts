// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { Dialog as ReactDialog } from '@mui/material';

export const Dialog = r2v(ReactDialog, {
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
