// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { Upload as ReactUpload } from 'antd';

export const Upload = r2v(ReactUpload, {
  slotsTransformConfig: {
    default: {
      transformVNode: true,
    },
  },
  vuePropsTransformConfig: {
    fileList: 'fileList',
    'onUpdate:fileList': {
      prop: 'onChange',
      transform:
        (update = Function.prototype) =>
        (info = { fileList: [] }) =>
          update(info?.fileList ?? []),
    },
  },
});
