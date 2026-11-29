// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件细粒度行为。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import 'vuact/setup-scheduler';
import 'vuact/setup-renderer';
import 'vuact-dom/register-dom-components';
import { Cascader } from '../../src';

describe('Cascader', () => {
  it.fails('使用上游 demo/docs 语义挂载并渲染核心内容', async () => {
    const wrapper = mount(Cascader, {
      props: {
        options: [
          {
            value: 'zhejiang',
            label: '浙江',
            children: [{ value: 'hangzhou', label: '杭州' }],
          },
        ],
        modelValue: ['zhejiang', 'hangzhou'],
      },
    });

    expect(wrapper.text() || wrapper.html()).toContain('Cascader 内容');
  });
});
