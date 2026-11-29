// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件细粒度行为。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import 'vuact/setup-scheduler';
import 'vuact/setup-renderer';
import 'vuact-dom/register-dom-components';
import { InputNumber } from '../../src';

describe('InputNumber', () => {
  it('使用上游 demo/docs 语义挂载并渲染核心内容', async () => {
    const wrapper = mount(InputNumber, {
      props: {
        modelValue: 12,
        min: 0,
        max: 100,
      },
    });

    expect(wrapper.text() || wrapper.html()).toContain('12');
  });

  it('映射 Vue 侧 modelValue 更新语义', async () => {
    const onUpdate = vi.fn();
    const wrapper = mount(InputNumber, {
      props: {
        modelValue: 'initial',
        'onUpdate:modelValue': onUpdate,
        min: 0,
        max: 100,
      },
    });

    await wrapper.find('input').setValue('18');
    expect(onUpdate).toHaveBeenCalledWith(18);
  });
});
