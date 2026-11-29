// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { Popover as ReactPopover } from 'antd';

export const Popover = r2v(ReactPopover, {
  slotsTransformConfig: {
    content: {
      elementProp: true,
      transformVNode: true,
    },
    default: {
      transformVNode: true,
    },
  },
  vuePropsTransformConfig: {
    'onUpdate:open': 'onOpenChange',
    open: 'open',
  },
});
