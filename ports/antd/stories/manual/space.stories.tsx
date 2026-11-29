// @ts-nocheck
import { createElement } from 'react';
import { h, ref } from 'vue';
import { Space } from '../../src';

const meta = {
  title: 'Manual/Space',
};

export default meta;

const button = (label, type = 'button') =>
  createElement('button', { type, style: { padding: '4px 12px' } }, label);

const block = createElement(
  'span',
  {
    style: {
      display: 'inline-block',
      padding: '20px 8px',
      background: '#f0f5ff',
      border: '1px solid #adc6ff',
    },
  },
  'Block'
);

export const Basic = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'space-basic-story' }, [
        h(Space, {
          children: [
            createElement('span', null, 'Space'),
            button('Button'),
            button('Click to Upload'),
            button('Confirm'),
          ],
        }),
      ]),
  }),
};

export const SizeControls = {
  render: () => ({
    setup: () => {
      const size = ref('small');
      const options = ['small', 'middle', 'large'];

      return () =>
        h('section', { 'data-testid': 'space-size-story' }, [
          h('p', { 'data-testid': 'space-size-state' }, `Size: ${size.value}`),
          h(
            'div',
            { style: { display: 'flex', gap: '8px', marginBottom: '16px' } },
            options.map((option) =>
              h(
                'button',
                {
                  key: option,
                  type: 'button',
                  onClick: () => {
                    size.value = option;
                  },
                },
                option
              )
            )
          ),
          h(Space, {
            size: size.value,
            children: [
              button('Primary'),
              button('Default'),
              button('Dashed'),
              button('Link'),
            ],
          }),
        ]);
    },
  }),
};

export const AlignVariants = {
  render: () => ({
    setup: () => () =>
      h(
        'section',
        {
          'data-testid': 'space-align-story',
          style: {
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          },
        },
        ['center', 'start', 'end', 'baseline'].map((align) =>
          h('div', { key: align }, [
            h(Space, {
              align,
              children: [
                createElement('span', null, align),
                button('Primary'),
                block,
              ],
            }),
          ])
        )
      ),
  }),
};
