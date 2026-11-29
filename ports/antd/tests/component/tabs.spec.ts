// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件细粒度行为。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import 'vuact/setup-scheduler';
import 'vuact/setup-renderer';
import 'vuact-dom/register-dom-components';
import { Tabs } from '../../src';

describe('Tabs', () => {
  it.fails('使用上游 demo/docs 语义挂载并渲染核心内容', async () => {
    const wrapper = mount(Tabs, {
      props: {
        activeKey: 'basic',
        items: [{ key: 'basic', label: '基础', children: '基础内容' }],
      },
    });

    expect(wrapper.text() || wrapper.html()).toContain('基础');
  });

  it.fails('映射 Vue 侧 activeKey 更新语义', async () => {
    const onUpdate = vi.fn();
    const wrapper = mount(Tabs, {
      props: {
        activeKey: 'basic',
        'onUpdate:activeKey': onUpdate,
        items: [{ key: 'basic', label: '基础', children: '基础内容' }],
      },
    });

    await wrapper.find('[role=tab]').trigger('click');
    expect(onUpdate).toHaveBeenCalledWith('advanced');
  });
});
