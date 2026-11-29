// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { Popconfirm as ReactPopconfirm } from 'antd';

export const Popconfirm = r2v(ReactPopconfirm, {
  slotsTransformConfig: {
    default: {
      transformVNode: true,
    },
  },
  vuePropsTransformConfig: {
    'onUpdate:open': 'onOpenChange',
    open: 'open',
  },
});
