// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件细粒度行为。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import 'vuact/setup-scheduler';
import 'vuact/setup-renderer';
import 'vuact-dom/register-dom-components';
import { Mentions } from '../../src';

describe('Mentions', () => {
  it('使用上游 demo/docs 语义挂载并渲染核心内容', async () => {
    const wrapper = mount(Mentions, {
      props: {
        modelValue: '@alice',
        options: [{ value: 'alice', label: 'Alice' }],
      },
    });

    expect(wrapper.text() || wrapper.html()).toContain('@alice');
  });

  it('映射 Vue 侧 modelValue 更新语义', async () => {
    const onUpdate = vi.fn();
    const wrapper = mount(Mentions, {
      props: {
        modelValue: 'initial',
        'onUpdate:modelValue': onUpdate,
        options: [{ value: 'alice', label: 'Alice' }],
      },
    });

    await wrapper.find('textarea, input').setValue('@bob');
    expect(onUpdate).toHaveBeenCalledWith('@bob');
  });
});
