// @ts-nocheck
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { createElement } from 'react';
import { h, ref } from 'vue';
import { Popover } from '../../src';

const meta = {
  title: 'Manual/Popover',
} satisfies Meta;

export default meta;

type Story = StoryObj;

const content = createElement(
  'div',
  null,
  createElement('p', null, 'Content'),
  createElement('p', null, 'Content')
);

const triggerButton = (label) =>
  createElement(
    'button',
    {
      type: 'button',
    },
    label
  );

export const Basic: Story = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'popover-basic-story' }, [
        h(Popover, {
          title: 'Title',
          content,
          getPopupContainer: (trigger) => trigger.parentElement,
          children: triggerButton('Hover me'),
        }),
      ]),
  }),
};

export const ArrowControls: Story = {
  render: () => ({
    setup: () => {
      const arrow = ref('Show');

      const mergedArrow = () => {
        if (arrow.value === 'Hide') {
          return false;
        }

        if (arrow.value === 'Center') {
          return { pointAtCenter: true };
        }

        return true;
      };

      const placementButton = (label, placement) =>
        h(Popover, {
          placement,
          title: 'Title',
          content,
          arrow: mergedArrow(),
          open: true,
          getPopupContainer: (trigger) => trigger.parentElement,
          children: triggerButton(label),
        });

      return () =>
        h('section', { 'data-testid': 'popover-arrow-story' }, [
          h('p', { 'data-testid': 'popover-arrow-state' }, arrow.value),
          h(
            'div',
            { style: { display: 'flex', gap: '8px', marginBottom: '16px' } },
            [
              h(
                'button',
                {
                  type: 'button',
                  onClick: () => {
                    arrow.value = 'Show';
                  },
                },
                'Show'
              ),
              h(
                'button',
                {
                  type: 'button',
                  onClick: () => {
                    arrow.value = 'Hide';
                  },
                },
                'Hide'
              ),
              h(
                'button',
                {
                  type: 'button',
                  onClick: () => {
                    arrow.value = 'Center';
                  },
                },
                'Center'
              ),
            ]
          ),
          h(
            'div',
            { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } },
            [
              placementButton('TL', 'topLeft'),
              placementButton('Top', 'top'),
              placementButton('TR', 'topRight'),
              placementButton('Left', 'left'),
              placementButton('Right', 'right'),
              placementButton('Bottom', 'bottom'),
              placementButton('BL', 'bottomLeft'),
              placementButton('BR', 'bottomRight'),
            ]
          ),
        ]);
    },
  }),
};

export const PlacementGrid: Story = {
  render: () => ({
    setup: () => {
      const placements = [
        'topLeft',
        'top',
        'topRight',
        'leftTop',
        'left',
        'leftBottom',
        'rightTop',
        'right',
        'rightBottom',
        'bottomLeft',
        'bottom',
        'bottomRight',
      ];

      return () =>
        h(
          'section',
          {
            'data-testid': 'popover-placement-story',
            style: {
              display: 'grid',
              gridTemplateColumns: 'repeat(4, minmax(120px, 1fr))',
              gap: '12px',
            },
          },
          placements.map((placement) =>
            h('div', { key: placement }, [
              h('p', null, placement),
              h(Popover, {
                placement,
                content: createElement('span', null, placement),
                autoAdjustOverflow: false,
                arrow: { pointAtCenter: true },
                forceRender: true,
                open: true,
                getPopupContainer: (trigger) => trigger.parentElement,
                children: createElement(
                  'span',
                  {
                    style: {
                      display: 'inline-block',
                      width: '40px',
                      height: '40px',
                      background: '#1677ff',
                    },
                  },
                  ''
                ),
              }),
            ])
          )
        );
    },
  }),
};
