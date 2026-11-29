// @ts-nocheck
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { h, ref } from 'vue';
import { Mentions } from '../../src';

const meta = {
  title: 'Manual/Mentions',
} satisfies Meta;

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
    setup: () => () =>
      h('section', { 'data-testid': 'mentions-basic-story' }, [
        h(Mentions, {
          style: { width: '100%' },
          modelValue: '@afc163',
          options,
        }),
      ]),
  }),
};

export const SizeVariants: Story = {
  render: () => ({
    setup: () => () =>
      h(
        'section',
        {
          'data-testid': 'mentions-size-story',
          style: {
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
          },
        },
        [
          h(Mentions, {
            size: 'large',
            modelValue: '',
            placeholder: 'large size',
            options,
          }),
          h(Mentions, {
            modelValue: '',
            placeholder: 'default size',
            options,
          }),
          h(Mentions, {
            size: 'small',
            modelValue: '',
            placeholder: 'small size',
            options,
          }),
        ]
      ),
  }),
};

export const ControlledClearable: Story = {
  render: () => ({
    setup: () => {
      const value = ref('hello world');

      return () =>
        h('section', { 'data-testid': 'mentions-controlled-story' }, [
          h(
            'p',
            { 'data-testid': 'mentions-controlled-state' },
            `Value: ${value.value}`
          ),
          h(Mentions, {
            modelValue: value.value,
            'onUpdate:modelValue': (nextValue) => {
              value.value = nextValue;
            },
            allowClear: true,
            options,
          }),
          h('br'),
          h(Mentions, {
            modelValue: value.value,
            'onUpdate:modelValue': (nextValue) => {
              value.value = nextValue;
            },
            allowClear: true,
            rows: 3,
            options,
          }),
        ]);
    },
  }),
};
