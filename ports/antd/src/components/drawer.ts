// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { Drawer as ReactDrawer } from 'antd';

export const Drawer = r2v(ReactDrawer, {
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
