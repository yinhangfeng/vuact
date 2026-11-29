import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Pagination } from '../../src';

const meta: Meta = {
  title: 'Manual/Pagination',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => {
      const current = ref(1);

      return () => (
        <section data-testid="pagination-basic-story">
          <p data-testid="pagination-current-state">Current: {current.value}</p>
          <Pagination
            current={current.value}
            total={50}
            onChange={(page: number) => {
              current.value = page;
            }}
          />
        </section>
      );
    },
  }),
};

export const AlignVariants: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="pagination-align-story">
        <p>start</p>
        <Pagination align="start" defaultCurrent={1} total={50} />
        <br />
        <p>center</p>
        <Pagination align="center" defaultCurrent={1} total={50} />
        <br />
        <p>end</p>
        <Pagination align="end" defaultCurrent={1} total={50} />
      </section>
    ),
  }),
};

export const ChangerAndJumper: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="pagination-total-story">
        <Pagination
          total={85}
          showSizeChanger
          showQuickJumper
          showTotal={(total: number) => `Total ${total} items`}
        />
      </section>
    ),
  }),
};
