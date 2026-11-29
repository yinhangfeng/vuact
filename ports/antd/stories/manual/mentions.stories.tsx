import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Mentions } from '../../src';

const meta: Meta = {
  title: 'Manual/Mentions',
};

export default meta;

type Story = StoryObj;

const options = [
  {
    value: 'afc163',
    label: 'afc163',
  },
  {
    value: 'zombieJ',
    label: 'zombieJ',
  },
  {
    value: 'yesmeck',
    label: 'yesmeck',
  },
];

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mentions-basic-story">
        <Mentions
          style={{ width: '100%' }}
          modelValue="@afc163"
          options={options}
        />
      </section>
    ),
  }),
};

export const SizeVariants: Story = {
  render: () => ({
    setup: () => () => (
      <section
        data-testid="mentions-size-story"
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}
      >
        <Mentions
          size="large"
          modelValue=""
          placeholder="large size"
          options={options}
        />
        <Mentions modelValue="" placeholder="default size" options={options} />
        <Mentions
          size="small"
          modelValue=""
          placeholder="small size"
          options={options}
        />
      </section>
    ),
  }),
};

export const ControlledClearable: Story = {
  render: () => ({
    setup: () => {
      const value = ref('hello world');

      return () => (
        <section data-testid="mentions-controlled-story">
          <p data-testid="mentions-controlled-state">Value: {value.value}</p>
          <Mentions
            modelValue={value.value}
            onUpdate:modelValue={(nextValue: string) => {
              value.value = nextValue;
            }}
            allowClear
            options={options}
          />
          <br />
          <Mentions
            modelValue={value.value}
            onUpdate:modelValue={(nextValue: string) => {
              value.value = nextValue;
            }}
            allowClear
            rows={3}
            options={options}
          />
        </section>
      );
    },
  }),
};
