import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Radio } from '../../src';

const meta: Meta = {
  title: 'Manual/Radio',
};

export default meta;

type Story = StoryObj;

const cities = ['Hangzhou', 'Shanghai', 'Beijing', 'Chengdu'];

export const Basic: Story = {
  render: () => ({
    setup: () => {
      const checked = ref(false);

      return () => (
        <section data-testid="radio-basic-story">
          <p data-testid="radio-checked-state">
            {checked.value ? 'checked' : 'unchecked'}
          </p>
          <Radio
            checked={checked.value}
            onUpdate:checked={(nextChecked: boolean) => {
              checked.value = nextChecked;
            }}
          >
            Radio
          </Radio>
        </section>
      );
    },
  }),
};

export const SizeVariants: Story = {
  render: () => ({
    setup: () => {
      const selected = ref('Hangzhou');

      const group = (sizeLabel: string) => (
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <strong>{sizeLabel}</strong>
          {cities.map((city) => (
            <Radio
              key={`${sizeLabel}-${city}`}
              checked={selected.value === city}
              onUpdate:checked={(nextChecked: boolean) => {
                if (nextChecked) {
                  selected.value = city;
                }
              }}
            >
              {city}
            </Radio>
          ))}
        </div>
      );

      return () => (
        <section
          data-testid="radio-size-story"
          style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
        >
          {group('large')}
          {group('default')}
          {group('small')}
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
        <section data-testid="radio-disabled-story">
          <div style={{ display: 'flex', gap: '12px' }}>
            <Radio checked={false} disabled={disabled.value}>
              Disabled unchecked
            </Radio>
            <Radio checked disabled={disabled.value}>
              Disabled checked
            </Radio>
          </div>
          <button
            type="button"
            onClick={() => {
              disabled.value = !disabled.value;
            }}
            style={{ marginTop: '16px' }}
          >
            Toggle disabled
          </button>
        </section>
      );
    },
  }),
};
