// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { SpeedDial as ReactSpeedDial } from '@mui/material';

export const SpeedDial = r2v(ReactSpeedDial, {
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
