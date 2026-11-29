// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { Select as ReactSelect } from 'antd';

export const Select = r2v(ReactSelect, {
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
