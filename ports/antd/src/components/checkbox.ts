// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { Checkbox as ReactCheckbox } from 'antd';

export const Checkbox = r2v(ReactCheckbox, {
  slotsTransformConfig: {
    default: {
      transformVNode: true,
    },
  },
  vuePropsTransformConfig: {
    checked: 'checked',
    'onUpdate:checked': {
      prop: 'onChange',
      transform:
        (update = Function.prototype) =>
        (event = { target: { checked: undefined } }) =>
          update(event?.target?.checked),
    },
  },
});
