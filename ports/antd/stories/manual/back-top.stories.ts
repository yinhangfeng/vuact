import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { h } from 'vue';
import { BackTop } from '../../src';

const meta = {
  title: 'Manual/BackTop',
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'back-top-manual-story' }, [
        h(
          'p',
          { 'data-testid': 'back-top-story-marker' },
          'BackTop manual coverage'
        ),
        h(BackTop, { visibilityHeight: 0, children: '返回顶部' }),
      ]),
  }),
};

export const ScrollHint: Story = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'back-top-scroll-story' }, [
        h(BackTop, { visibilityHeight: 0 }),
        h('p', 'Scroll down to see the bottom-right.'),
        h(
          'div',
          {
            style: {
              height: '240px',
              padding: '16px',
              background: 'rgba(22, 119, 255, 0.06)',
            },
          },
          'Scrollable content placeholder'
        ),
        h('p', { 'data-testid': 'back-top-scroll-target' }, 'Bottom sentinel'),
      ]),
  }),
};
