// 该文件由 vuact codegen 生成。
import type { DefineComponent } from 'vue';
import { r2v } from 'vuact';
import { Button as ReactButton } from '@vuact-fixture/react-ui';

export const Button: DefineComponent<any, any> = r2v(ReactButton, {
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
