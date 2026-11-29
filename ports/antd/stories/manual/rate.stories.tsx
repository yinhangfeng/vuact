// @ts-nocheck
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { h, ref } from 'vue';
import { Rate } from '../../src';

const meta = {
  title: 'Manual/Rate',
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => {
      const value = ref(0);

      return () =>
        h('section', { 'data-testid': 'rate-basic-story' }, [
          h(
            'p',
            { 'data-testid': 'rate-value-state' },
            `Value: ${value.value}`
          ),
          h(Rate, {
            modelValue: value.value,
            'onUpdate:modelValue': (nextValue) => {
              value.value = nextValue;
            },
          }),
        ]);
    },
  }),
};

export const SizeVariants: Story = {
  render: () => ({
    setup: () => () =>
      h(
        'section',
        {
          'data-testid': 'rate-size-story',
          style: { display: 'flex', flexDirection: 'column', gap: '12px' },
        },
        [
          h('p', null, 'large'),
          h(Rate, { size: 'large', defaultValue: 3 }),
          h('p', null, 'default'),
          h(Rate, { defaultValue: 3 }),
          h('p', null, 'small'),
          h(Rate, { size: 'small', defaultValue: 3 }),
        ]
      ),
  }),
};

export const DisabledValue: Story = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'rate-disabled-story' }, [
        h('p', null, 'Disabled value: 2'),
        h(Rate, { disabled: true, defaultValue: 2 }),
      ]),
  }),
};
