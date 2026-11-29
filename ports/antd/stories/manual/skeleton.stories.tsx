import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Skeleton } from '../../src';

const meta: Meta = {
  title: 'Manual/Skeleton',
};

export default meta;

type Story = StoryObj;

const content = () => (
  <article>
    <h4 style={{ marginBottom: 16 }}>Ant Design, a design language</h4>
    <p>
      We supply a series of design principles, practical patterns and high
      quality design resources (Sketch and Axure), to help people create their
      product prototypes beautifully and efficiently.
    </p>
  </article>
);

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="skeleton-basic-story">
        <Skeleton paragraph={{ rows: 3 }} />
      </section>
    ),
  }),
};

export const ActiveParagraph: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="skeleton-active-story">
        <Skeleton active paragraph={{ rows: 4 }} />
      </section>
    ),
  }),
};

export const LoadingContent: Story = {
  render: () => ({
    setup: () => {
      const loading = ref(false);

      return () => (
        <section
          data-testid="skeleton-content-story"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            width: '100%',
          }}
        >
          <Skeleton loading={loading.value} active>
            {content()}
          </Skeleton>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              disabled={loading.value}
              onClick={() => {
                loading.value = true;
              }}
            >
              Show Skeleton
            </button>
            <button
              type="button"
              onClick={() => {
                loading.value = false;
              }}
            >
              Show Content
            </button>
          </div>
        </section>
      );
    },
  }),
};
