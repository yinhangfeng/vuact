// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { ConfigProvider as ReactConfigProvider } from 'antd';

export const ConfigProvider = r2v(ReactConfigProvider, {
  slotsTransformConfig: {
    default: {
      transformVNode: true,
    },
  },
});
