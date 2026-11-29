// 该文件由 vuact codegen 生成。
import type { DefineComponent } from 'vue';
import { r2v } from 'vuact';
import { Tour as ReactTour } from 'antd';

export const Tour: DefineComponent<any, any> = r2v(ReactTour, {
  vuePropsTransformConfig: {
    'onUpdate:open': 'onOpenChange',
    open: 'open',
  },
});
