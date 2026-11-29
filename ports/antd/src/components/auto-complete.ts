// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { AutoComplete as ReactAutoComplete } from 'antd';

export const AutoComplete = r2v(ReactAutoComplete, {
  vuePropsTransformConfig: {
    modelValue: 'value',
    'onUpdate:modelValue': 'onChange',
  },
});
