// @ts-nocheck
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { createElement } from 'react';
import { h, ref } from 'vue';
import { Popover, QRCode } from '../../src';

const meta = {
  title: 'Manual/QRCode',
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => {
      const text = ref('https://ant.design/');

      return () =>
        h(
          'section',
          {
            'data-testid': 'qrcode-basic-story',
            style: {
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '12px',
            },
          },
          [
            h('p', { 'data-testid': 'qrcode-value-state' }, text.value),
            h(QRCode, { value: text.value || '-' }),
            h('input', {
              placeholder: '-',
              maxlength: 60,
              value: text.value,
              onInput: (event) => {
                text.value = event.target.value;
              },
            }),
          ]
        );
    },
  }),
};

export const CustomColors: Story = {
  render: () => ({
    setup: () => () =>
      h(
        'section',
        {
          'data-testid': 'qrcode-color-story',
          style: { display: 'flex', gap: '16px', alignItems: 'center' },
        },
        [
          h('div', null, [
            h('p', null, 'success color'),
            h(QRCode, {
              value: 'https://ant.design/',
              color: '#52c41a',
            }),
          ]),
          h('div', null, [
            h('p', null, 'info layout'),
            h(QRCode, {
              value: 'https://ant.design/',
              color: '#1677ff',
              bgColor: '#f5f5f5',
            }),
          ]),
        ]
      ),
  }),
};

export const PopoverCard: Story = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'qrcode-popover-story' }, [
        h(Popover, {
          content: createElement(QRCode as any, {
            value: 'https://ant.design',
            bordered: false,
          }),
          getPopupContainer: (trigger) => trigger.parentElement,
          children: createElement('button', { type: 'button' }, 'Hover me'),
        }),
      ]),
  }),
};
