// 该文件由 vuact codegen 生成。
import type { DefineComponent } from 'vue';
import { r2v } from 'vuact';
import { DatePicker as ReactDatePicker } from 'antd';

export const DatePicker: DefineComponent<any, any> = r2v(ReactDatePicker, {
  vuePropsTransformConfig: {
    modelValue: 'value',
    'onUpdate:modelValue': {
      prop: 'onChange',
      transform: (update) => (value) => update?.(value),
    },
  },
});
