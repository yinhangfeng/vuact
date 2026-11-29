// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { Empty as ReactEmpty } from 'antd';

export const Empty = r2v(ReactEmpty, {
  slotsTransformConfig: {
    default: {
      transformVNode: true,
    },
    description: {
      elementProp: true,
      transformVNode: true,
    },
  },
});
