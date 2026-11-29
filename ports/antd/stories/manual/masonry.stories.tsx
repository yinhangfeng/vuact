// @ts-nocheck
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { createElement } from 'react';
import { h, ref } from 'vue';
import { Masonry } from '../../src';

const meta = {
  title: 'Manual/Masonry',
} satisfies Meta;

export default meta;

type Story = StoryObj;

const basicHeights = [
  150, 50, 90, 70, 110, 150, 130, 80, 50, 90, 100, 150, 60, 50, 80,
];

const createCard = (label, height, extraChildren = []) =>
  createElement(
    'article',
    {
      style: {
        minHeight: `${height}px`,
        border: '1px solid #f0f0f0',
        borderRadius: '8px',
        boxSizing: 'border-box',
        padding: '12px',
        background: '#fff',
      },
    },
    createElement('strong', null, label),
    ...extraChildren
  );

export const Basic: Story = {
  render: () => ({
    setup: () => {
      const items = basicHeights.map((height, index) => ({
        key: `item-${index}`,
        data: height,
        children:
          index === 4
            ? createCard("I'm Special", height, [
                createElement('p', { key: 'desc' }, "Let's have a meal"),
              ])
            : createCard(`Item ${index + 1}`, height),
      }));

      return () =>
        h('section', { 'data-testid': 'masonry-basic-story' }, [
          h(Masonry, {
            columns: 4,
            gutter: 16,
            items,
          }),
        ]);
    },
  }),
};

export const DynamicItems: Story = {
  render: () => ({
    setup: () => {
      const items = ref(
        basicHeights.map((height, index) => ({
          key: index,
          data: height,
          children: createCard(`Item ${index + 1}`, height, [
            createElement(
              'button',
              {
                key: 'remove',
                type: 'button',
                onClick: () => removeItem(index),
                style: {
                  display: 'block',
                  marginTop: '12px',
                },
              },
              `Remove ${index + 1}`
            ),
          ]),
        }))
      );

      const addItem = () => {
        const nextKey = items.value.length
          ? Math.max(...items.value.map((item) => item.key)) + 1
          : 0;
        items.value = [
          ...items.value,
          {
            key: nextKey,
            data: 90,
            children: createCard(`Item ${nextKey + 1}`, 90, [
              createElement(
                'button',
                {
                  key: 'remove',
                  type: 'button',
                  onClick: () => removeItem(nextKey),
                  style: {
                    display: 'block',
                    marginTop: '12px',
                  },
                },
                `Remove ${nextKey + 1}`
              ),
            ]),
          },
        ];
      };

      const removeItem = (key) => {
        items.value = items.value.filter((item) => item.key !== key);
      };

      return () =>
        h('section', { 'data-testid': 'masonry-dynamic-story' }, [
          h(
            'p',
            { 'data-testid': 'masonry-dynamic-count' },
            `Items: ${items.value.length}`
          ),
          h(Masonry, {
            columns: 4,
            gutter: 16,
            items: items.value,
          }),
          h(
            'button',
            {
              type: 'button',
              onClick: addItem,
              style: {
                width: '100%',
                marginTop: '16px',
              },
            },
            'Add Item'
          ),
        ]);
    },
  }),
};

export const ResponsiveColumns: Story = {
  render: () => ({
    setup: () => {
      const items = basicHeights.map((height, index) => ({
        key: `responsive-${index}`,
        data: height,
        index,
        children: createCard(`Card ${index + 1}`, height),
      }));

      return () =>
        h('section', { 'data-testid': 'masonry-responsive-story' }, [
          h(Masonry, {
            columns: { xs: 1, sm: 2, md: 3, lg: 4 },
            gutter: { xs: 8, sm: 12, md: 16 },
            items,
          }),
        ]);
    },
  }),
};
