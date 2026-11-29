// 该文件由 vuact codegen 生成。
import type { DefineComponent } from 'vue';
import { r2v } from 'vuact';
import { Popconfirm as ReactPopconfirm } from 'antd';

export const Popconfirm: DefineComponent<any, any> = r2v(ReactPopconfirm, {
  vuePropsTransformConfig: {
    'onUpdate:open': 'onOpenChange',
    open: 'open',
  },
});
