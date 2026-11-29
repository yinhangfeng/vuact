// 该文件由 vuact codegen 生成。
import { r2v } from 'vuact';
import { Tabs as ReactTabs } from 'antd';

export const Tabs = r2v(ReactTabs, {
  vuePropsTransformConfig: {
    activeKey: 'activeKey',
    'onUpdate:activeKey': 'onChange',
  },
});
