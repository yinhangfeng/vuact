// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { DatePicker as ReactDatePicker } from 'antd';

export const DatePicker = r2v(ReactDatePicker, {
  vuePropsTransformConfig: {
    modelValue: 'value',
    'onUpdate:modelValue': {
      prop: 'onChange',
      transform:
        (update = Function.prototype) =>
        (value = undefined) =>
          update(value),
    },
  },
});
