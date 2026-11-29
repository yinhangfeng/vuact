// 该文件由 vuact codegen 生成。
import type { DefineComponent } from 'vue';
import { r2v } from 'vuact';
import { Upload as ReactUpload } from 'antd';

export const Upload: DefineComponent<any, any> = r2v(ReactUpload, {
  vuePropsTransformConfig: {
    fileList: 'fileList',
    'onUpdate:fileList': {
      prop: 'onChange',
      transform: (update) => (info) => update?.(info?.fileList ?? []),
    },
  },
});
