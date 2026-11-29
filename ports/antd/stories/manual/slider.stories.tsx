// @ts-nocheck
import { h, ref } from 'vue';
import { Slider } from '../../src';

const meta = {
  title: 'Manual/Slider',
};

export default meta;

export const Basic = {
  render: () => ({
    setup: () => {
      const disabled = ref(false);
      const value = ref(30);
      const rangeValue = ref([20, 50]);

      return () =>
        h('section', { 'data-testid': 'slider-basic-story' }, [
          h(
            'p',
            { 'data-testid': 'slider-value-state' },
            `Value: ${value.value}`
          ),
          h(Slider, {
            modelValue: value.value,
            'onUpdate:modelValue': (nextValue) => {
              value.value = nextValue;
            },
            disabled: disabled.value,
          }),
          h(Slider, {
            range: true,
            modelValue: rangeValue.value,
            'onUpdate:modelValue': (nextValue) => {
              rangeValue.value = nextValue;
            },
            disabled: disabled.value,
          }),
          h(
            'button',
            {
              type: 'button',
              onClick: () => {
                disabled.value = !disabled.value;
              },
            },
            'Toggle disabled'
          ),
        ]);
    },
  }),
};

export const DraggableTrack = {
  render: () => ({
    setup: () => {
      const value = ref([20, 50]);

      return () =>
        h('section', { 'data-testid': 'slider-draggable-story' }, [
          h(
            'p',
            { 'data-testid': 'slider-range-state' },
            `${value.value[0]} - ${value.value[1]}`
          ),
          h(Slider, {
            range: { draggableTrack: true },
            modelValue: value.value,
            'onUpdate:modelValue': (nextValue) => {
              value.value = nextValue;
            },
          }),
        ]);
    },
  }),
};

export const EditableRange = {
  render: () => ({
    setup: () => {
      const value = ref([20, 80]);

      return () =>
        h('section', { 'data-testid': 'slider-editable-story' }, [
          h(
            'p',
            { 'data-testid': 'slider-editable-state' },
            value.value.join(', ')
          ),
          h(Slider, {
            range: { editable: true, minCount: 1, maxCount: 5 },
            modelValue: value.value,
            'onUpdate:modelValue': (nextValue) => {
              value.value = nextValue;
            },
          }),
        ]);
    },
  }),
};
