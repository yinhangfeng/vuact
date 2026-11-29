// 该文件由 vuact codegen 生成。
import type { DefineComponent } from 'vue';
import { r2v } from 'vuact';
import { InputNumber as ReactInputNumber } from 'antd';

export const InputNumber: DefineComponent<any, any> = r2v(ReactInputNumber, {
  vuePropsTransformConfig: {
    modelValue: 'value',
    'onUpdate:modelValue': 'onChange',
  },
});
