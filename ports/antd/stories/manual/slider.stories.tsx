import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Checkbox, Slider } from '../../src';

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

// DisabledHandle 复刻 upstream demo/disabled-handle.tsx
export const DisabledHandle: Story = {
  render: () => {
    const value = ref<number[]>([20, 50, 80]);
    const disabled = ref<boolean[]>([false, false, false]);
    const handleOptions = [
      { key: 'start', label: 'Disabled Handle 1' },
      { key: 'middle', label: 'Disabled Handle 2' },
      { key: 'end', label: 'Disabled Handle 3' },
    ];
    return {
      setup: () => () => (
        <section data-testid="slider-disabled-handle-story">
          <Slider
            range={{ draggableTrack: true, minCount: 2, maxCount: 5 }}
            modelValue={value.value}
            onUpdate:modelValue={(next?: number[]) => {
              value.value = next ?? value.value;
            }}
            disabled={disabled.value}
          />
          <div
            style={{
              display: 'flex',
              gap: '12px',
              flexWrap: 'wrap',
              marginTop: '16px',
            }}
          >
            {handleOptions.map((handle, index) => (
              <Checkbox
                key={handle.key}
                checked={disabled.value[index]}
                onUpdate:checked={(checked: boolean) => {
                  const next = [...disabled.value];
                  next[index] = checked;
                  disabled.value = next;
                }}
              >
                {handle.label}
              </Checkbox>
            ))}
          </div>
        </section>
      ),
    };
  },
};
