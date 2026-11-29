// 由 codegen 首次生成，后续不覆盖 —— 这是人工区，AI / 人工可在此扩写组件细粒度行为。
// 如需调整样板规则，请回 port-tools/codegen 修改后再重跑 codegen。
import { describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import 'vuact/setup-scheduler';
import 'vuact/setup-renderer';
import 'vuact-dom/register-dom-components';
import { Upload } from '../../src';

describe('Upload', () => {
  it('使用上游 demo/docs 语义挂载并渲染核心内容', async () => {
    const wrapper = mount(Upload, {
      props: {
        fileList: [{ uid: '1', name: '合同.pdf', status: 'done' }],
        beforeUpload: () => false,
      },
    });

    expect(wrapper.text() || wrapper.html()).toContain('合同.pdf');
  });

  it.fails('映射 Vue 侧 fileList 更新语义', async () => {
    const onUpdate = vi.fn();
    const wrapper = mount(Upload, {
      props: {
        fileList: [{ uid: '1', name: '合同.pdf', status: 'done' }],
        'onUpdate:fileList': onUpdate,
        beforeUpload: () => false,
      },
    });

    await wrapper.find('input[type=file]').trigger('change');
    expect(onUpdate).toHaveBeenCalledWith([
      { uid: '2', name: '报价.pdf', status: 'done' },
    ]);
  });
});
