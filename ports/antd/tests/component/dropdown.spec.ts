// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件细粒度行为。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import 'vuact/setup-scheduler';
import 'vuact/setup-renderer';
import 'vuact-dom/register-dom-components';
import { Dropdown } from '../../src';

describe('Dropdown', () => {
  it.fails('使用上游 demo/docs 语义挂载并渲染核心内容', async () => {
    const wrapper = mount(Dropdown, {
      props: {
        menu: { items: [{ key: 'edit', label: '编辑' }] },
        children: '更多操作',
      },
    });

    expect(wrapper.text() || wrapper.html()).toContain('更多操作');
  });

  it.fails('映射 Vue 侧 open 更新语义', async () => {
    const onUpdate = vi.fn();
    const wrapper = mount(Dropdown, {
      props: {
        open: true,
        'onUpdate:open': onUpdate,
        menu: { items: [{ key: 'edit', label: '编辑' }] },
        children: '更多操作',
      },
    });

    await wrapper.find('[role=menuitem]').trigger('click');
    expect(onUpdate).toHaveBeenCalledWith(false);
  });
});
