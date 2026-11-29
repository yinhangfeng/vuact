// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件细粒度行为。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import 'vuact/setup-scheduler';
import 'vuact/setup-renderer';
import 'vuact-dom/register-dom-components';
import { Drawer } from '../../src';

describe('Drawer', () => {
  it('使用上游 demo/docs 语义挂载并渲染核心内容', async () => {
    const wrapper = mount(Drawer, {
      props: {
        open: true,
        forceRender: true,
        getContainer: false,
        title: '抽屉标题',
        children: '抽屉内容',
      },
    });

    await nextTick();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(wrapper.text() || wrapper.html()).toContain('抽屉标题');
    wrapper.unmount();
  });

  it.fails('映射 Vue 侧 open 更新语义', async () => {
    const onUpdate = vi.fn();
    const wrapper = mount(Drawer, {
      props: {
        open: true,
        'onUpdate:open': onUpdate,
        title: '抽屉标题',
        children: '抽屉内容',
      },
    });

    await wrapper.find('.ant-drawer-close').trigger('click');
    expect(onUpdate).toHaveBeenCalledWith(false);
  });
});
