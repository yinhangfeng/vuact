import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { createElement } from 'react';
import { h, ref } from 'vue';
import { Badge, Button, Switch } from '../../src';

const meta = {
  title: 'Manual/Badge',
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'badge-manual-story' }, [
        h(
          'p',
          { 'data-testid': 'badge-story-marker' },
          'Badge manual coverage'
        ),
        h(Badge, { count: 7, title: '未读消息', children: '消息入口' }),
      ]),
  }),
};

const avatarBox = (label: string) =>
  createElement(
    'span',
    {
      className: 'ant-avatar ant-avatar-square ant-avatar-lg',
      style: {
        backgroundColor: '#1677ff',
        color: '#fff',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 40,
        height: 40,
      },
    },
    label
  );

const badgeRowStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '24px',
  marginBottom: '16px',
};

export const CountVariants: Story = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'badge-count-story' }, [
        h('div', { style: badgeRowStyle }, [
          h(Badge, { count: 5, children: avatarBox('A') }),
          h(Badge, { count: 0, showZero: true, children: avatarBox('B') }),
          h(Badge, {
            count: createElement(
              'span',
              { style: { color: '#f5222d' } },
              'clock alert'
            ),
            children: avatarBox('C'),
          }),
        ]),
      ]),
  }),
};

export const SizeVariants: Story = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'badge-size-story' }, [
        h('div', { style: badgeRowStyle }, [
          h('span', 'medium'),
          h(Badge, { size: 'default', count: 5, children: avatarBox('M') }),
          h('span', 'small'),
          h(Badge, { size: 'small', count: 5, children: avatarBox('S') }),
        ]),
      ]),
  }),
};

export const DynamicControls: Story = {
  render: () => ({
    setup: () => {
      const count = ref(5);
      const show = ref(true);

      return () =>
        h('section', { 'data-testid': 'badge-dynamic-story' }, [
          h('div', { style: badgeRowStyle }, [
            h(Badge, { count: count.value, children: avatarBox('D') }),
            h(Button, {
              'aria-label': 'decline',
              onClick: () => {
                count.value = Math.max(count.value - 1, 0);
              },
              children: 'decline',
            }),
            h(Button, {
              'aria-label': 'increase',
              onClick: () => {
                count.value += 1;
              },
              children: 'increase',
            }),
            h(Button, {
              'aria-label': 'random',
              onClick: () => {
                count.value = 42;
              },
              children: 'random',
            }),
          ]),
          h(
            'p',
            { 'data-testid': 'badge-current-count' },
            `count: ${count.value}`
          ),
          h('div', { style: badgeRowStyle }, [
            h(Badge, { dot: show.value, children: avatarBox('dot') }),
            h(Switch, {
              checked: show.value,
              onChange: (checked: boolean) => {
                show.value = checked;
              },
            }),
            h(
              'span',
              { 'data-testid': 'badge-dot-state' },
              show.value ? 'shown' : 'hidden'
            ),
          ]),
        ]);
    },
  }),
};
