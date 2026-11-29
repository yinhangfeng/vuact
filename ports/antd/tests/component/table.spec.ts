// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件细粒度行为。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import 'vuact/setup-scheduler';
import 'vuact/setup-renderer';
import 'vuact-dom/register-dom-components';
import { Table } from '../../src';

describe('Table', () => {
  it.fails('使用上游 demo/docs 语义挂载并渲染核心内容', async () => {
    const wrapper = mount(Table, {
      props: {
        columns: [{ title: '名称', dataIndex: 'name', key: 'name' }],
        dataSource: [{ key: '1', name: '任务 A' }],
        pagination: false,
      },
    });

    expect(wrapper.text() || wrapper.html()).toContain('任务 A');
  });
});
