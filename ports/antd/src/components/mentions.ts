// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { Mentions as ReactMentions } from 'antd';

export const Mentions = r2v(ReactMentions, {
  vuePropsTransformConfig: {
    modelValue: 'value',
    'onUpdate:modelValue': 'onChange',
  },
});
