// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { Switch as ReactSwitch } from 'antd';

export const Switch = r2v(ReactSwitch, {
  slotsTransformConfig: {
    checkedChildren: {
      elementProp: true,
      transformVNode: true,
    },
    unCheckedChildren: {
      elementProp: true,
      transformVNode: true,
    },
  },
  vuePropsTransformConfig: {
    checked: 'checked',
    'onUpdate:checked': 'onChange',
  },
});
