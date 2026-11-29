// @ts-nocheck
import { createElement } from 'react';
import { h, ref } from 'vue';
import { Collapse } from '../../src';

const meta = {
  title: 'Manual/Collapse',
};

export default meta;

const text =
  'A dog is a type of domesticated animal. Known for its loyalty and faithfulness, it can be found as a welcome guest in many households across the world.';

const panelContent = () => createElement('p', null, text);

const baseItems = [
  {
    key: '1',
    label: 'This is panel header 1',
    children: panelContent(),
  },
  {
    key: '2',
    label: 'This is panel header 2',
    children: panelContent(),
  },
  {
    key: '3',
    label: 'This is panel header 3',
    children: panelContent(),
  },
];

export const Basic = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'collapse-manual-story' }, [
        h(
          'p',
          { 'data-testid': 'collapse-story-marker' },
          'Collapse manual coverage'
        ),
        h(Collapse, {
          items: [{ key: '1', label: '折叠面板', children: '面板内容' }],
          defaultActiveKey: ['1'],
        }),
      ]),
  }),
};

export const MultiplePanels = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'collapse-panels-story' }, [
        h(Collapse, {
          items: baseItems,
          defaultActiveKey: ['1'],
        }),
      ]),
  }),
};

export const AccordionPanels = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'collapse-accordion-story' }, [
        h('p', 'accordion enabled'),
        h(Collapse, {
          accordion: true,
          items: baseItems,
        }),
      ]),
  }),
};

export const SizeVariants = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'collapse-size-story' }, [
        h(Collapse, {
          items: [
            {
              key: 'medium',
              label: 'This is medium size panel header',
              children: panelContent(),
            },
          ],
        }),
        h(Collapse, {
          size: 'small',
          items: [
            {
              key: 'small',
              label: 'This is small size panel header',
              children: panelContent(),
            },
          ],
        }),
        h(Collapse, {
          size: 'large',
          items: [
            {
              key: 'large',
              label: 'This is large size panel header',
              children: panelContent(),
            },
          ],
        }),
      ]),
  }),
};

export const ExpandIconPlacement = {
  render: () => ({
    setup: () => {
      const placement = ref('start');

      return () =>
        h('section', { 'data-testid': 'collapse-placement-story' }, [
          h(
            'button',
            {
              type: 'button',
              onClick: () => {
                placement.value = 'end';
              },
            },
            'Use end placement'
          ),
          h(
            'p',
            { 'data-testid': 'collapse-placement-state' },
            `placement: ${placement.value}`
          ),
          h(Collapse, {
            defaultActiveKey: ['1'],
            expandIconPlacement: placement.value,
            items: baseItems.map((item) => ({
              ...item,
              extra: createElement('span', { 'aria-label': 'settings' }, '*'),
            })),
          }),
        ]);
    },
  }),
};
