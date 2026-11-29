// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { TreeSelect as ReactTreeSelect } from 'antd';

export const TreeSelect = r2v(ReactTreeSelect, {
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
