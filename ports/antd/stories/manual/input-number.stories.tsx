// @ts-nocheck
import { h, ref } from 'vue';
import { InputNumber } from '../../src';

const meta = {
  title: 'Manual/InputNumber',
};

export default meta;

export const Basic = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'input-number-manual-story' }, [
        h(
          'p',
          { 'data-testid': 'input-number-story-marker' },
          'InputNumber manual coverage'
        ),
        h(InputNumber, { modelValue: 42, min: 0, max: 100 }),
      ]),
  }),
};

export const SizeVariants = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'input-number-size-story' }, [
        h('p', 'large'),
        h('p', 'default'),
        h('p', 'small'),
        h(
          'div',
          { style: { display: 'flex', gap: '12px', alignItems: 'center' } },
          [
            h(InputNumber, {
              size: 'large',
              min: 1,
              max: 100000,
              modelValue: 3,
            }),
            h(InputNumber, { min: 1, max: 100000, modelValue: 3 }),
            h(InputNumber, {
              size: 'small',
              min: 1,
              max: 100000,
              modelValue: 3,
            }),
          ]
        ),
      ]),
  }),
};

export const ControlledValue = {
  render: () => ({
    setup: () => {
      const value = ref(3);

      return () =>
        h('section', { 'data-testid': 'input-number-controlled-story' }, [
          h(
            'p',
            { 'data-testid': 'input-number-controlled-state' },
            String(value.value)
          ),
          h(InputNumber, {
            min: 1,
            max: 10,
            modelValue: value.value,
            'onUpdate:modelValue': (nextValue) => {
              value.value = nextValue;
            },
          }),
        ]);
    },
  }),
};

export const DisabledToggle = {
  render: () => ({
    setup: () => {
      const disabled = ref(true);

      return () =>
        h('section', { 'data-testid': 'input-number-disabled-story' }, [
          h(InputNumber, {
            min: 1,
            max: 10,
            disabled: disabled.value,
            modelValue: 3,
          }),
          h('div', { style: { marginTop: '20px' } }, [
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
          ]),
        ]);
    },
  }),
};
