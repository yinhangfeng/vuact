// 该文件由 vuact codegen 生成。
import type { DefineComponent } from 'vue';
import { r2v } from 'vuact';
import { Modal as ReactModal } from '@mui/material';

export const Modal: DefineComponent<any, any> = r2v(ReactModal, {
  vuePropsTransformConfig: {
    'onUpdate:open': {
      prop: 'onClose',
      transform: (update) => () => update?.(false),
    },
    open: 'open',
  },
});
