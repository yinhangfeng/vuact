// 该文件由 vuact codegen 生成。
import type { DefineComponent } from 'vue';
import { r2v } from 'vuact';
import { SpeedDial as ReactSpeedDial } from '@mui/material';

export const SpeedDial: DefineComponent<any, any> = r2v(ReactSpeedDial, {
  vuePropsTransformConfig: {
    'onUpdate:open': {
      prop: 'onClose',
      transform: (update) => () => update?.(false),
    },
    open: 'open',
  },
});
