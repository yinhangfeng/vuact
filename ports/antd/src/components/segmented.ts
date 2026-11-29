// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { Segmented as ReactSegmented } from 'antd';

export const Segmented = r2v(ReactSegmented, {
  vuePropsTransformConfig: {
    modelValue: 'value',
    'onUpdate:modelValue': 'onChange',
  },
});
