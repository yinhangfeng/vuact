// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { Slider as ReactSlider } from 'antd';

export const Slider = r2v(ReactSlider, {
  vuePropsTransformConfig: {
    modelValue: 'value',
    'onUpdate:modelValue': 'onChange',
  },
});
