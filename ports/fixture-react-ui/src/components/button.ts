// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { Button as ReactButton } from '@vuact-fixture/react-ui';

export const Button = r2v(ReactButton, {
  slotsTransformConfig: {
    suffixIcon: {
      elementProp: true,
    },
  },
  vuePropsTransformConfig: {
    modelValue: 'value',
    'onUpdate:modelValue': 'onChange',
  },
});
