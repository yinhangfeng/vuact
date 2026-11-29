import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { createElement } from 'react';
import { h, ref } from 'vue';
import { Avatar, Badge, Button } from '../../src';

const meta = {
  title: 'Manual/Avatar',
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'avatar-manual-story' }, [
        h(
          'p',
          { 'data-testid': 'avatar-story-marker' },
          'Avatar manual coverage'
        ),
        h(Avatar, { children: 'AB' }),
      ]),
  }),
};

const avatarBox = (text: string) =>
  createElement(
    'span',
    {
      className: 'ant-avatar ant-avatar-square',
      style: {
        backgroundColor: '#1677ff',
        color: '#fff',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 32,
        height: 32,
      },
    },
    text
  );

export const SizesAndShapes: Story = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'avatar-sizes-story' }, [
        h(
          'div',
          { style: { display: 'flex', flexWrap: 'wrap', gap: '16px' } },
          [
            h(Avatar, { size: 64, children: 'Large User' }),
            h(Avatar, { size: 'large', children: 'LU' }),
            h(Avatar, { children: 'U' }),
            h(Avatar, { size: 'small', children: 'S' }),
            h(Avatar, { size: 14, children: 'XS' }),
          ]
        ),
        h(
          'div',
          {
            style: {
              display: 'flex',
              flexWrap: 'wrap',
              gap: '16px',
              marginTop: '16px',
            },
          },
          [
            h(Avatar, { shape: 'square', size: 64, children: 'Square' }),
            h(Avatar, { shape: 'square', size: 'large', children: 'SQ' }),
            h(Avatar, { shape: 'square', children: 'Q' }),
            h(Avatar, { shape: 'square', size: 'small', children: 'SS' }),
            h(Avatar, { shape: 'square', size: 14, children: 'XS' }),
          ]
        ),
      ]),
  }),
};

export const WithBadge: Story = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'avatar-badge-story' }, [
        h(
          'div',
          { style: { display: 'flex', alignItems: 'center', gap: '24px' } },
          [
            h(Badge, { count: 1, children: avatarBox('SQ') }),
            h(Badge, { dot: true, children: avatarBox('DT') }),
            h('span', 'dot status'),
          ]
        ),
      ]),
  }),
};

export const DynamicUserAndGap: Story = {
  render: () => ({
    setup: () => {
      const users = ['U', 'Lucy', 'Tom', 'Edward'];
      const colors = ['#f56a00', '#7265e6', '#ffbf00', '#00a2ae'];
      const gaps = [4, 3, 2, 1];
      const userIndex = ref(0);
      const gapIndex = ref(0);

      return () =>
        h('section', { 'data-testid': 'avatar-dynamic-story' }, [
          h(Avatar, {
            style: {
              backgroundColor: colors[userIndex.value],
              verticalAlign: 'middle',
            },
            size: 'large',
            gap: gaps[gapIndex.value],
            children: users[userIndex.value],
          }),
          h(
            'span',
            {
              'data-testid': 'avatar-current-user',
              style: { marginLeft: '8px' },
            },
            `user: ${users[userIndex.value]}`
          ),
          h(
            'span',
            {
              'data-testid': 'avatar-current-gap',
              style: { marginLeft: '8px' },
            },
            `gap: ${gaps[gapIndex.value]}`
          ),
          h(Button, {
            size: 'small',
            style: { margin: '0 16px', verticalAlign: 'middle' },
            onClick: () => {
              userIndex.value = (userIndex.value + 1) % users.length;
            },
            children: 'ChangeUser',
          }),
          h(Button, {
            size: 'small',
            style: { verticalAlign: 'middle' },
            onClick: () => {
              gapIndex.value = (gapIndex.value + 1) % gaps.length;
            },
            children: 'changeGap',
          }),
        ]);
    },
  }),
};
