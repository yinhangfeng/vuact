// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { Popover as ReactPopover } from '@mui/material';

export const Popover = r2v(ReactPopover, {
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
