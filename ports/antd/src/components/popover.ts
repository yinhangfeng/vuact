// 该文件由 vuact codegen 生成。
import type { DefineComponent } from 'vue';
import { r2v } from 'vuact';
import { Popover as ReactPopover } from 'antd';

export const Popover: DefineComponent<any, any> = r2v(ReactPopover, {
  vuePropsTransformConfig: {
    'onUpdate:open': 'onOpenChange',
    open: 'open',
  },
});
