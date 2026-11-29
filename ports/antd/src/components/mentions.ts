// 该文件由 vuact codegen 生成。
import type { DefineComponent } from 'vue';
import { r2v } from 'vuact';
import { Mentions as ReactMentions } from 'antd';

export const Mentions: DefineComponent<any, any> = r2v(ReactMentions, {
  vuePropsTransformConfig: {
    modelValue: 'value',
    'onUpdate:modelValue': 'onChange',
  },
});
