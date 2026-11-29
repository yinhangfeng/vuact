// @ts-nocheck
import { h, ref } from 'vue';
import { Segmented } from '../../src';

const meta = {
  title: 'Manual/Segmented',
};

export default meta;

const periodOptions = ['Daily', 'Weekly', 'Monthly', 'Quarterly', 'Yearly'];

export const Basic = {
  render: () => ({
    setup: () => {
      const value = ref('Daily');

      return () =>
        h('section', { 'data-testid': 'segmented-basic-story' }, [
          h(
            'p',
            { 'data-testid': 'segmented-value-state' },
            `Selected: ${value.value}`
          ),
          h(Segmented, {
            modelValue: value.value,
            'onUpdate:modelValue': (nextValue) => {
              value.value = nextValue;
            },
            options: periodOptions,
          }),
        ]);
    },
  }),
};

export const SizeVariants = {
  render: () => ({
    setup: () => () =>
      h(
        'section',
        {
          'data-testid': 'segmented-size-story',
          style: {
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            gap: '12px',
          },
        },
        [
          h('strong', null, 'Large'),
          h(Segmented, { size: 'large', options: periodOptions }),
          h('strong', null, 'Default'),
          h(Segmented, { options: periodOptions }),
          h('strong', null, 'Small'),
          h(Segmented, { size: 'small', options: periodOptions }),
        ]
      ),
  }),
};

export const DisabledOptions = {
  render: () => ({
    setup: () => () =>
      h(
        'section',
        {
          'data-testid': 'segmented-disabled-story',
          style: {
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            gap: '12px',
          },
        },
        [
          h(Segmented, {
            options: ['Map', 'Transit', 'Satellite'],
            disabled: true,
          }),
          h(Segmented, {
            options: [
              'Daily',
              { label: 'Weekly', value: 'Weekly', disabled: true },
              'Monthly',
              { label: 'Quarterly', value: 'Quarterly', disabled: true },
              'Yearly',
            ],
          }),
        ]
      ),
  }),
};
