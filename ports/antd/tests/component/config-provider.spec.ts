// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件细粒度行为。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import 'vuact/setup-scheduler';
import 'vuact/setup-renderer';
import 'vuact-dom/register-dom-components';
import { ConfigProvider } from '../../src';

describe('ConfigProvider', () => {
  it('使用上游 demo/docs 语义挂载并渲染核心内容', async () => {
    const wrapper = mount(ConfigProvider, {
      props: {
        theme: { token: { colorPrimary: '#1677ff' } },
        children: '主题内容',
      },
    });

    expect(wrapper.text() || wrapper.html()).toContain('主题内容');
  });
});
