// @ts-nocheck
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { h, ref } from 'vue';
import { Radio } from '../../src';

const meta = {
  title: 'Manual/Radio',
} satisfies Meta;

export default meta;

type Story = StoryObj;

const cities = ['Hangzhou', 'Shanghai', 'Beijing', 'Chengdu'];

export const Basic: Story = {
  render: () => ({
    setup: () => {
      const checked = ref(false);

      return () =>
        h('section', { 'data-testid': 'radio-basic-story' }, [
          h(
            'p',
            { 'data-testid': 'radio-checked-state' },
            checked.value ? 'checked' : 'unchecked'
          ),
          h(Radio, {
            checked: checked.value,
            'onUpdate:checked': (nextChecked) => {
              checked.value = nextChecked;
            },
            children: 'Radio',
          }),
        ]);
    },
  }),
};

export const SizeVariants: Story = {
  render: () => ({
    setup: () => {
      const selected = ref('Hangzhou');

      const group = (sizeLabel) =>
        h(
          'div',
          { style: { display: 'flex', gap: '12px', alignItems: 'center' } },
          [
            h('strong', null, sizeLabel),
            ...cities.map((city) =>
              h(Radio, {
                key: `${sizeLabel}-${city}`,
                checked: selected.value === city,
                'onUpdate:checked': (nextChecked) => {
                  if (nextChecked) {
                    selected.value = city;
                  }
                },
                children: city,
              })
            ),
          ]
        );

      return () =>
        h(
          'section',
          {
            'data-testid': 'radio-size-story',
            style: { display: 'flex', flexDirection: 'column', gap: '12px' },
          },
          [group('large'), group('default'), group('small')]
        );
    },
  }),
};

export const DisabledToggle: Story = {
  render: () => ({
    setup: () => {
      const disabled = ref(true);

      return () =>
        h('section', { 'data-testid': 'radio-disabled-story' }, [
          h('div', { style: { display: 'flex', gap: '12px' } }, [
            h(Radio, {
              checked: false,
              disabled: disabled.value,
              children: 'Disabled unchecked',
            }),
            h(Radio, {
              checked: true,
              disabled: disabled.value,
              children: 'Disabled checked',
            }),
          ]),
          h(
            'button',
            {
              type: 'button',
              onClick: () => {
                disabled.value = !disabled.value;
              },
              style: { marginTop: '16px' },
            },
            'Toggle disabled'
          ),
        ]);
    },
  }),
};
