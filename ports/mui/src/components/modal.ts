// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { Modal as ReactModal } from '@mui/material';

export const Modal = r2v(ReactModal, {
  slotsTransformConfig: {
    default: {
      transformVNode: true,
      unwrapSingle: true,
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
