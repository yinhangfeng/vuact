import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Space } from '../../src';

const meta: Meta = {
  title: 'Manual/Icon',
};

export default meta;

type Story = StoryObj;

// Basic 参考 upstream demo/basic.tsx：使用内联 SVG 展示图标尺寸、旋转与 spin 动画。
export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="icon-manual-story">
        <Space size="middle" style={{ fontSize: '24px' }}>
          <svg viewBox="0 0 24 24" width="1em" height="1em" aria-label="home">
            <path fill="currentColor" d="M12 3l9 8h-3v9h-5v-6h-2v6H6v-9H3z" />
          </svg>
          <svg
            viewBox="0 0 24 24"
            width="1em"
            height="1em"
            aria-label="settings"
          >
            <path
              fill="currentColor"
              d="M12 8a4 4 0 100 8 4 4 0 000-8zm9 4l-2.1-.7a7 7 0 00-.7-1.7l1-2-2.8-2.8-2 1a7 7 0 00-1.7-.7L12 3H8l-.7 2.1a7 7 0 00-1.7.7l-2-1L.8 7.6l1 2a7 7 0 00-.7 1.7L-1 12l.9 4 2.1.7a7 7 0 00.7 1.7l-1 2 2.8 2.8 2-1a7 7 0 001.7.7L8 25h4l.7-2.1a7 7 0 001.7-.7l2 1 2.8-2.8-1-2a7 7 0 00.7-1.7L21 16z"
            />
          </svg>
          <svg
            viewBox="0 0 24 24"
            width="1em"
            height="1em"
            aria-label="sync"
            style={{ animation: 'spin 1.2s linear infinite' }}
          >
            <path
              fill="currentColor"
              d="M12 4V1L8 5l4 4V6a6 6 0 11-6 6H4a8 8 0 108-8z"
            />
          </svg>
          <svg viewBox="0 0 24 24" width="1em" height="1em" aria-label="smile">
            <circle cx="12" cy="12" r="10" fill="currentColor" />
            <circle cx="8.5" cy="10" r="1.3" fill="#fff" />
            <circle cx="15.5" cy="10" r="1.3" fill="#fff" />
            <path
              d="M8 14c1.2 1.5 2.5 2.2 4 2.2s2.8-.7 4-2.2"
              fill="none"
              stroke="#fff"
              stroke-width="1.8"
              stroke-linecap="round"
            />
          </svg>
        </Space>
      </section>
    ),
  }),
};
