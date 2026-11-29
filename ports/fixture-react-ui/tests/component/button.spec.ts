// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件细粒度行为。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { describe, it } from 'vitest';
import { mount } from '@vue/test-utils';
import 'vuact/setup-scheduler';
import 'vuact/setup-renderer';
import 'vuact-dom/register-dom-components';
import { Button } from '../../src';

// mount 由 AI / 人工在补全断言时使用，此处仅占位以避免 unused 警告。
void mount;

describe('Button', () => {
  // 由 AI / 人工补充 mount 断言：const wrapper = mount(Button, { props: {…} });
  it.todo('能独立挂载');

  it.todo('支持 v-model:modelValue 双向同步');
  it.todo('触发 onUpdate:modelValue 事件，参数符合预期');
  it.todo('suffixIcon slot 渲染到正确位置');
});
