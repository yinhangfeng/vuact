// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { Card as ReactCard } from 'antd';

export const Card = r2v(ReactCard, {
  slotsTransformConfig: {
    default: {
      transformVNode: true,
    },
    extra: {
      elementProp: true,
      transformVNode: true,
    },
  },
});
