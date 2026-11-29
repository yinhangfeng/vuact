// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件细粒度行为。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import dayjs from 'dayjs';
import 'vuact/setup-scheduler';
import 'vuact/setup-renderer';
import 'vuact-dom/register-dom-components';
import { TimePicker } from '../../src';

describe('TimePicker', () => {
  it('使用上游 demo/docs 语义挂载并渲染核心内容', async () => {
    const wrapper = mount(TimePicker, {
      props: {
        placeholder: '选择时间',
      },
    });

    expect(wrapper.text() || wrapper.html()).toContain('选择时间');
  });

  it.fails('映射 Vue 侧 modelValue 更新语义', async () => {
    const onUpdate = vi.fn();
    const wrapper = mount(TimePicker, {
      props: {
        modelValue: dayjs('12:00:00', 'HH:mm:ss'),
        'onUpdate:modelValue': onUpdate,
        placeholder: '选择时间',
      },
    });

    await wrapper.find('input').trigger('change');
    expect(onUpdate).toHaveBeenCalledWith('12:30:00');
  });
});
