// 该文件由 vuact codegen 生成。
import type { DefineComponent } from 'vue';
import { r2v } from 'vuact';
import { Select as ReactSelect } from 'antd';

export const Select: DefineComponent<any, any> = r2v(ReactSelect, {
  vuePropsTransformConfig: {
    modelValue: 'value',
    'onUpdate:modelValue': {
      prop: 'onChange',
      transform: (update) => (value) => update?.(value),
    },
  },
});
