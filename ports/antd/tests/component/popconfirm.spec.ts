// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件细粒度行为。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import 'vuact/setup-scheduler';
import 'vuact/setup-renderer';
import 'vuact-dom/register-dom-components';
import { Popconfirm } from '../../src';

describe('Popconfirm', () => {
  it.fails('使用上游 demo/docs 语义挂载并渲染核心内容', async () => {
    const wrapper = mount(Popconfirm, {
      props: {
        open: true,
        title: '确认删除？',
        children: '删除',
      },
    });

    expect(wrapper.text() || wrapper.html()).toContain('确认删除？');
  });

  it.fails('映射 Vue 侧 open 更新语义', async () => {
    const onUpdate = vi.fn();
    const wrapper = mount(Popconfirm, {
      props: {
        open: true,
        'onUpdate:open': onUpdate,
        title: '确认删除？',
        children: '删除',
      },
    });

    await wrapper.find('.ant-popconfirm-buttons button').trigger('click');
    expect(onUpdate).toHaveBeenCalledWith(false);
  });
});
