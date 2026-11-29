// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件细粒度行为。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import 'vuact/setup-scheduler';
import 'vuact/setup-renderer';
import 'vuact-dom/register-dom-components';
import { Segmented } from '../../src';

describe('Segmented', () => {
  it('使用上游 demo/docs 语义挂载并渲染核心内容', async () => {
    const wrapper = mount(Segmented, {
      props: {
        modelValue: 'daily',
        options: [
          { label: '日', value: 'daily' },
          { label: '周', value: 'weekly' },
        ],
      },
    });

    expect(wrapper.text() || wrapper.html()).toContain('日');
  });

  it.fails('映射 Vue 侧 modelValue 更新语义', async () => {
    const onUpdate = vi.fn();
    const wrapper = mount(Segmented, {
      props: {
        modelValue: 'initial',
        'onUpdate:modelValue': onUpdate,
        options: [
          { label: '日', value: 'daily' },
          { label: '周', value: 'weekly' },
        ],
      },
    });

    await wrapper.findAll('.ant-segmented-item')[1]?.trigger('click');
    expect(onUpdate).toHaveBeenCalledWith('weekly');
  });
});
