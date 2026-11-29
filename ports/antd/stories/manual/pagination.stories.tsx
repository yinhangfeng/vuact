// @ts-nocheck
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { h, ref } from 'vue';
import { Pagination } from '../../src';

const meta = {
  title: 'Manual/Pagination',
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => {
      const current = ref(1);

      return () =>
        h('section', { 'data-testid': 'pagination-basic-story' }, [
          h(
            'p',
            { 'data-testid': 'pagination-current-state' },
            `Current: ${current.value}`
          ),
          h(Pagination, {
            current: current.value,
            total: 50,
            onChange: (page) => {
              current.value = page;
            },
          }),
        ]);
    },
  }),
};

export const AlignVariants: Story = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'pagination-align-story' }, [
        h('p', null, 'start'),
        h(Pagination, { align: 'start', defaultCurrent: 1, total: 50 }),
        h('br'),
        h('p', null, 'center'),
        h(Pagination, { align: 'center', defaultCurrent: 1, total: 50 }),
        h('br'),
        h('p', null, 'end'),
        h(Pagination, { align: 'end', defaultCurrent: 1, total: 50 }),
      ]),
  }),
};

export const ChangerAndJumper: Story = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'pagination-total-story' }, [
        h(Pagination, {
          total: 85,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total) => `Total ${total} items`,
        }),
      ]),
  }),
};
