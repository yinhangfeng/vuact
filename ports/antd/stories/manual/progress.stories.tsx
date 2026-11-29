// @ts-nocheck
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { h } from 'vue';
import { Progress } from '../../src';

const meta = {
  title: 'Manual/Progress',
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'progress-basic-story' }, [
        h(Progress, { percent: 50 }),
      ]),
  }),
};

export const SizeVariants: Story = {
  render: () => ({
    setup: () => () =>
      h(
        'section',
        {
          'data-testid': 'progress-size-story',
          style: { display: 'flex', flexDirection: 'column', gap: '16px' },
        },
        [
          h('h3', null, 'Line sizes'),
          h('div', { style: { width: '300px' } }, [
            h(Progress, { percent: 50 }),
            h(Progress, { percent: 50, size: 'small' }),
            h(Progress, { percent: 50, size: [300, 20] }),
          ]),
          h('h3', null, 'Circle sizes'),
          h(
            'div',
            { style: { display: 'flex', gap: '30px', alignItems: 'center' } },
            [
              h(Progress, { type: 'circle', percent: 50 }),
              h(Progress, { type: 'circle', percent: 50, size: 'small' }),
              h(Progress, { type: 'circle', percent: 50, size: 20 }),
            ]
          ),
          h('h3', null, 'Dashboard sizes'),
          h(
            'div',
            { style: { display: 'flex', gap: '30px', alignItems: 'center' } },
            [
              h(Progress, { type: 'dashboard', percent: 50 }),
              h(Progress, { type: 'dashboard', percent: 50, size: 'small' }),
              h(Progress, { type: 'dashboard', percent: 50, size: 20 }),
            ]
          ),
          h('h3', null, 'Steps sizes'),
          h(
            'div',
            { style: { display: 'flex', gap: '12px', alignItems: 'center' } },
            [
              h(Progress, { steps: 3, percent: 50 }),
              h(Progress, { steps: 3, percent: 50, size: 'small' }),
              h(Progress, { steps: 3, percent: 50, size: 20 }),
              h(Progress, { steps: 3, percent: 50, size: [20, 30] }),
            ]
          ),
        ]
      ),
  }),
};

export const CircleStatus: Story = {
  render: () => ({
    setup: () => () =>
      h(
        'section',
        {
          'data-testid': 'progress-circle-story',
          style: { display: 'flex', flexDirection: 'column', gap: '16px' },
        },
        [
          h(
            'div',
            { style: { display: 'flex', alignItems: 'center', gap: '8px' } },
            [
              h(Progress, {
                type: 'circle',
                railColor: '#e6f4ff',
                percent: 60,
                strokeWidth: 20,
                size: 14,
                format: (number) => `进行中，已完成${number}%`,
              }),
              h('span', null, '代码发布'),
            ]
          ),
          h(
            'div',
            { style: { display: 'flex', gap: '12px', flexWrap: 'wrap' } },
            [
              h('div', null, [
                h('p', null, '30%'),
                h(Progress, { type: 'circle', percent: 30, size: 80 }),
              ]),
              h('div', null, [
                h('p', null, '70% exception'),
                h(Progress, {
                  type: 'circle',
                  percent: 70,
                  size: 80,
                  status: 'exception',
                }),
              ]),
              h('div', null, [
                h('p', null, '100% success'),
                h(Progress, { type: 'circle', percent: 100, size: 80 }),
              ]),
            ]
          ),
        ]
      ),
  }),
};
