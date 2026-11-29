// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { InputNumber as ReactInputNumber } from 'antd';

export const InputNumber = r2v(ReactInputNumber, {
  vuePropsTransformConfig: {
    modelValue: 'value',
    'onUpdate:modelValue': 'onChange',
  },
});
