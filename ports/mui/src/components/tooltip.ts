// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { Tooltip as ReactTooltip } from '@mui/material';

export const Tooltip = r2v(ReactTooltip, {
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
