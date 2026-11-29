// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { Tag as ReactTag } from 'antd';

export const Tag = r2v(ReactTag, {
  slotsTransformConfig: {
    closeIcon: {
      elementProp: true,
      transformVNode: true,
    },
    default: {
      transformVNode: true,
    },
    icon: {
      elementProp: true,
      transformVNode: true,
    },
  },
});
