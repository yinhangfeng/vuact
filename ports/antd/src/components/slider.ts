// 该文件由 vuact codegen 生成。
import type { DefineComponent } from 'vue';
import { r2v } from 'vuact';
import { Slider as ReactSlider } from 'antd';

export const Slider: DefineComponent<any, any> = r2v(ReactSlider, {
  vuePropsTransformConfig: {
    modelValue: 'value',
    'onUpdate:modelValue': 'onChange',
  },
});
