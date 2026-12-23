import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { InputNumber } from '../../src';

const meta: Meta = {
  title: 'Manual/InputNumber',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="input-number-manual-story">
        <p data-testid="input-number-story-marker">
          InputNumber manual coverage
        </p>
        <InputNumber modelValue={42} min={0} max={100} />
      </section>
    ),
  }),
};

export const SizeVariants: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="input-number-size-story">
        <p>large</p>
        <p>default</p>
        <p>small</p>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <InputNumber size="large" min={1} max={100000} modelValue={3} />
          <InputNumber min={1} max={100000} modelValue={3} />
          <InputNumber size="small" min={1} max={100000} modelValue={3} />
        </div>
      </section>
    ),
  }),
};

export const ControlledValue: Story = {
  render: () => ({
    setup: () => {
      const value = ref(3);

      return () => (
        <section data-testid="input-number-controlled-story">
          <p data-testid="input-number-controlled-state">
            {String(value.value)}
          </p>
          <InputNumber
            min={1}
            max={10}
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

export const DisabledToggle: Story = {
  render: () => ({
    setup: () => {
      const disabled = ref(true);

      return () => (
        <section data-testid="input-number-disabled-story">
          <InputNumber
            min={1}
            max={10}
            disabled={disabled.value}
            modelValue={3}
          />
          <div style={{ marginTop: '20px' }}>
            <button
              type="button"
              onClick={() => {
                disabled.value = !disabled.value;
              }}
            >
              Toggle disabled
            </button>
          </div>
        </section>
      );
    },
  }),
};

// AllowClear 复刻 upstream demo/allow-clear.tsx
export const AllowClear: Story = {
  render: () => ({
    setup: () => () => (
      <section
        data-testid="input-number-allow-clear-story"
        style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
      >
        <InputNumber allowClear defaultValue={100} style={{ width: '140px' }} />
        <InputNumber
          allowClear
          defaultValue={0}
          suffix="kg"
          style={{ width: '140px' }}
        />
        <InputNumber
          allowClear
          mode="spinner"
          defaultValue={0}
          style={{ width: '160px' }}
        />
      </section>
    ),
  }),
};
