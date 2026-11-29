// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { Dropdown as ReactDropdown } from 'antd';

export const Dropdown = r2v(ReactDropdown, {
  slotsTransformConfig: {
    default: {
      transformVNode: true,
      unwrapSingle: true,
    },
  },
  vuePropsTransformConfig: {
    'onUpdate:open': 'onOpenChange',
    open: 'open',
  },
});
