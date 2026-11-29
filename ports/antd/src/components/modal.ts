// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { Modal as ReactModal } from 'antd';

export const Modal = r2v(ReactModal, {
  slotsTransformConfig: {
    default: {
      transformVNode: true,
    },
  },
  vuePropsTransformConfig: {
    'onUpdate:open': {
      prop: 'onCancel',
      transform:
        (update = Function.prototype) =>
        () =>
          update(false),
    },
    open: 'open',
  },
});
