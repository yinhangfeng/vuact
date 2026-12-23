// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { Snackbar as ReactSnackbar } from '@mui/material';

export const Snackbar = r2v(ReactSnackbar, {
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
