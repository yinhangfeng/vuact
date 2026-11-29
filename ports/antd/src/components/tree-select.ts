// 该文件由 vuact codegen 生成。
import type { DefineComponent } from 'vue';
import { r2v } from 'vuact';
import { TreeSelect as ReactTreeSelect } from 'antd';

export const TreeSelect: DefineComponent<any, any> = r2v(ReactTreeSelect, {
  vuePropsTransformConfig: {
    modelValue: 'value',
    'onUpdate:modelValue': {
      prop: 'onChange',
      transform: (update) => (value) => update?.(value),
    },
  },
});
