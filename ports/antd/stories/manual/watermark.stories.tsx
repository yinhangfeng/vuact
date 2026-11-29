import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Watermark } from '../../src';

const meta: Meta = {
  title: 'Manual/Watermark',
};

export default meta;

type Story = StoryObj;

// Basic 复刻 upstream demo/basic.tsx：单行水印
export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="watermark-basic-story">
        <Watermark content="Ant Design">
          <div style={{ height: '500px' }} />
        </Watermark>
      </section>
    ),
  }),
};

// MultiLine 复刻 upstream demo/multi-line.tsx：双行水印
export const MultiLine: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="watermark-multi-line-story">
        <Watermark content={['Ant Design', 'Happy Working']}>
          <div style={{ height: '500px' }} />
        </Watermark>
      </section>
    ),
  }),
};

// Image 自定义场景：Watermark 包裹真实可见的内容（参考 custom.tsx 的简化版）
export const Image: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="watermark-image-story">
        <Watermark
          content="Vuact"
          font={{ color: 'rgba(0, 0, 0, 0.25)', fontSize: 16 }}
          rotate={-22}
          gap={[100, 100]}
        >
          <div style={{ padding: '24px', minHeight: '300px' }}>
            <h3>Vuact Watermark wraps any content</h3>
            <p>水印内容区域：可以包裹任意 Vue / React 节点。</p>
          </div>
        </Watermark>
      </section>
    ),
  }),
};
