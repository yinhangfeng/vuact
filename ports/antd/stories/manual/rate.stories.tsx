import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Rate } from '../../src';

const meta: Meta = {
  title: 'Manual/Rate',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => {
      const value = ref(0);

      return () => (
        <section data-testid="rate-basic-story">
          <p data-testid="rate-value-state">Value: {value.value}</p>
          <Rate
            modelValue={value.value}
            onUpdate:modelValue={(nextValue: number) => {
              value.value = nextValue;
            }}
          />
        </section>
      );
    },
  }),
};

export const SizeVariants: Story = {
  render: () => ({
    setup: () => () => (
      <section
        data-testid="rate-size-story"
        style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
      >
        <p>large</p>
        <Rate size="large" defaultValue={3} />
        <p>default</p>
        <Rate defaultValue={3} />
        <p>small</p>
        <Rate size="small" defaultValue={3} />
      </section>
    ),
  }),
};

export const DisabledValue: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="rate-disabled-story">
        <p>Disabled value: 2</p>
        <Rate disabled defaultValue={2} />
      </section>
    ),
  }),
};
