import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Segmented } from '../../src';

const meta: Meta = {
  title: 'Manual/Segmented',
};

export default meta;

type Story = StoryObj;

const periodOptions = ['Daily', 'Weekly', 'Monthly', 'Quarterly', 'Yearly'];

export const Basic: Story = {
  render: () => ({
    setup: () => {
      const value = ref('Daily');

      return () => (
        <section data-testid="segmented-basic-story">
          <p data-testid="segmented-value-state">Selected: {value.value}</p>
          <Segmented
            modelValue={value.value}
            onUpdate:modelValue={(nextValue: string) => {
              value.value = nextValue;
            }}
            options={periodOptions}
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
        data-testid="segmented-size-story"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: '12px',
        }}
      >
        <strong>Large</strong>
        <Segmented size="large" options={periodOptions} />
        <strong>Default</strong>
        <Segmented options={periodOptions} />
        <strong>Small</strong>
        <Segmented size="small" options={periodOptions} />
      </section>
    ),
  }),
};

export const DisabledOptions: Story = {
  render: () => ({
    setup: () => () => (
      <section
        data-testid="segmented-disabled-story"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: '12px',
        }}
      >
        <Segmented options={['Map', 'Transit', 'Satellite']} disabled />
        <Segmented
          options={[
            'Daily',
            { label: 'Weekly', value: 'Weekly', disabled: true },
            'Monthly',
            { label: 'Quarterly', value: 'Quarterly', disabled: true },
            'Yearly',
          ]}
        />
      </section>
    ),
  }),
};
