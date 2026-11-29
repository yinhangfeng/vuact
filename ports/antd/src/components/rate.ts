// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { Rate as ReactRate } from 'antd';

export const Rate = r2v(ReactRate, {
  vuePropsTransformConfig: {
    modelValue: 'value',
    'onUpdate:modelValue': 'onChange',
  },
});
