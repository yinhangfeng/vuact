// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { Menu as ReactMenu } from '@mui/material';

export const Menu = r2v(ReactMenu, {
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
