// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { Tooltip as ReactTooltip } from 'antd';

export const Tooltip = r2v(ReactTooltip, {
  slotsTransformConfig: {
    default: {
      transformVNode: true,
    },
  },
  vuePropsTransformConfig: {
    'onUpdate:open': 'onOpenChange',
    open: 'open',
  },
});
