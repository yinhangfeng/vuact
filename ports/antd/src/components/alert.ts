// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { Alert as ReactAlert } from 'antd';

export const Alert = r2v(ReactAlert, {
  slotsTransformConfig: {
    action: {
      elementProp: true,
      transformVNode: true,
    },
  },
});
