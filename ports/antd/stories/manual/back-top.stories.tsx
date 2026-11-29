import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { BackTop } from '../../src';

const meta: Meta = {
  title: 'Manual/BackTop',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="back-top-manual-story">
        <p data-testid="back-top-story-marker">BackTop manual coverage</p>
        <BackTop visibilityHeight={0}>
          <button class="ant-float-btn" type="button">
            返回顶部
          </button>
        </BackTop>
      </section>
    ),
  }),
};

export const ScrollHint: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="back-top-scroll-story">
        <BackTop visibilityHeight={0} />
        <p>Scroll down to see the bottom-right.</p>
        <div
          style={{
            height: '240px',
            padding: '16px',
            background: 'rgba(22, 119, 255, 0.06)',
          }}
        >
          Scrollable content placeholder
        </div>
        <p data-testid="back-top-scroll-target">Bottom sentinel</p>
      </section>
    ),
  }),
};
