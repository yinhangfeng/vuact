// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { TimePicker as ReactTimePicker } from 'antd';

export const TimePicker = r2v(ReactTimePicker, {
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
