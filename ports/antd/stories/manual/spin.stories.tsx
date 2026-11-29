import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Spin } from '../../src';

const meta: Meta = {
  title: 'Manual/Spin',
};

export default meta;

type Story = StoryObj;

const alertCard = () => (
  <article
    style={{
      border: '1px solid #91caff',
      borderRadius: 8,
      background: '#e6f4ff',
      padding: 16,
    }}
  >
    <h4 style={{ margin: '0 0 8px' }}>Alert message title</h4>
    <p style={{ margin: 0 }}>
      Further details about the context of this alert.
    </p>
  </article>
);

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="spin-basic-story">
        <Spin />
      </section>
    ),
  }),
};

export const SizeVariants: Story = {
  render: () => ({
    setup: () => () => (
      <section
        data-testid="spin-size-story"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
        }}
      >
        <Spin size="small" />
        <Spin />
        <Spin size="large" />
      </section>
    ),
  }),
};

export const NestedLoading: Story = {
  render: () => ({
    setup: () => {
      const loading = ref(false);

      return () => (
        <section
          data-testid="spin-nested-story"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          <p data-testid="spin-loading-state">
            {loading.value ? 'loading' : 'idle'}
          </p>
          <Spin spinning={loading.value} tip="Loading...">
            {alertCard()}
          </Spin>
          <button
            type="button"
            onClick={() => {
              loading.value = !loading.value;
            }}
          >
            Toggle loading
          </button>
        </section>
      );
    },
  }),
};
