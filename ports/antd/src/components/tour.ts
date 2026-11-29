// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { Tour as ReactTour } from 'antd';

export const Tour = r2v(ReactTour, {
  vuePropsTransformConfig: {
    'onUpdate:open': 'onOpenChange',
    open: 'open',
  },
});
