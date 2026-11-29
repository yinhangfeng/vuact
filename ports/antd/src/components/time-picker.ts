// 该文件由 vuact codegen 生成。
import type { DefineComponent } from 'vue';
import { r2v } from 'vuact';
import { TimePicker as ReactTimePicker } from 'antd';

export const TimePicker: DefineComponent<any, any> = r2v(ReactTimePicker, {
  vuePropsTransformConfig: {
    modelValue: 'value',
    'onUpdate:modelValue': {
      prop: 'onChange',
      transform: (update) => (value) => update?.(value),
    },
  },
});
