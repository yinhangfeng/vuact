import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Slider } from '../../src';

const meta: Meta = {
  title: 'Manual/Slider',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => {
      const disabled = ref(false);
      const value = ref(30);
      const rangeValue = ref<[number, number]>([20, 50]);

      return () => (
        <section data-testid="slider-basic-story">
          <p data-testid="slider-value-state">Value: {value.value}</p>
          <Slider
            modelValue={value.value}
            onUpdate:modelValue={(nextValue: number) => {
              value.value = nextValue;
            }}
            disabled={disabled.value}
          />
          <Slider
            range
            modelValue={rangeValue.value}
            onUpdate:modelValue={(nextValue: [number, number]) => {
              rangeValue.value = nextValue;
            }}
            disabled={disabled.value}
          />
          <button
            type="button"
            onClick={() => {
              disabled.value = !disabled.value;
            }}
          >
            Toggle disabled
          </button>
        </section>
      );
    },
  }),
};

export const DraggableTrack: Story = {
  render: () => ({
    setup: () => {
      const value = ref<[number, number]>([20, 50]);

      return () => (
        <section data-testid="slider-draggable-story">
          <p data-testid="slider-range-state">
            {value.value[0]} - {value.value[1]}
          </p>
          <Slider
            range={{ draggableTrack: true }}
            modelValue={value.value}
            onUpdate:modelValue={(nextValue: [number, number]) => {
              value.value = nextValue;
            }}
          />
        </section>
      );
    },
  }),
};

export const EditableRange: Story = {
  render: () => ({
    setup: () => {
      const value = ref<[number, number]>([20, 80]);

      return () => (
        <section data-testid="slider-editable-story">
          <p data-testid="slider-editable-state">{value.value.join(', ')}</p>
          <Slider
            range={{ editable: true, minCount: 1, maxCount: 5 }}
            modelValue={value.value}
            onUpdate:modelValue={(nextValue: [number, number]) => {
              value.value = nextValue;
            }}
          />
        </section>
      );
    },
  }),
};
