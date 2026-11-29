// @ts-nocheck
import { createElement } from 'react';
import { h, ref } from 'vue';
import { Button, Card, Flex } from '../../src';

const meta = {
  title: 'Manual/Flex',
};

export default meta;

const box = (key, color) =>
  h('div', {
    key,
    style: {
      width: '25%',
      height: '54px',
      backgroundColor: color,
      borderRadius: '6px',
    },
  });

export const Basic = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'flex-manual-story' }, [
        h('p', { 'data-testid': 'flex-story-marker' }, 'Flex manual coverage'),
        h(Flex, { gap: 'small', children: ['弹性项一', '弹性项二'] }),
      ]),
  }),
};

export const DirectionToggle = {
  render: () => ({
    setup: () => {
      const direction = ref('horizontal');

      return () =>
        h('section', { 'data-testid': 'flex-direction-story' }, [
          h(
            'div',
            { style: { display: 'flex', gap: '8px', marginBottom: '12px' } },
            ['horizontal', 'vertical'].map((value) =>
              h(
                'button',
                {
                  key: value,
                  type: 'button',
                  onClick: () => {
                    direction.value = value;
                  },
                },
                value
              )
            )
          ),
          h('p', { 'data-testid': 'flex-direction-state' }, direction.value),
          h(Flex, {
            vertical: direction.value === 'vertical',
            children: [
              box('1', '#1677ffbf'),
              box('2', '#1677ff'),
              box('3', '#1677ffbf'),
              box('4', '#1677ff'),
            ],
          }),
        ]);
    },
  }),
};

export const AlignControls = {
  render: () => ({
    setup: () => {
      const justify = ref('flex-start');
      const align = ref('flex-start');

      return () =>
        h('section', { 'data-testid': 'flex-align-story' }, [
          h('p', { 'data-testid': 'flex-justify-state' }, justify.value),
          h('p', { 'data-testid': 'flex-align-state' }, align.value),
          h(
            'div',
            { style: { display: 'flex', gap: '8px', marginBottom: '12px' } },
            [
              h(
                'button',
                {
                  type: 'button',
                  onClick: () => {
                    justify.value = 'space-between';
                  },
                },
                'space-between'
              ),
              h(
                'button',
                {
                  type: 'button',
                  onClick: () => {
                    align.value = 'center';
                  },
                },
                'center'
              ),
            ]
          ),
          h(Flex, {
            justify: justify.value,
            align: align.value,
            style: {
              width: '100%',
              height: '120px',
              borderRadius: '6px',
              border: '1px solid #40a9ff',
            },
            children: [
              h(Button, { type: 'primary', children: 'Primary' }),
              h(Button, { type: 'primary', children: 'Primary' }),
              h(Button, { type: 'primary', children: 'Primary' }),
              h(Button, { type: 'primary', children: 'Primary' }),
            ],
          }),
        ]);
    },
  }),
};

export const CardCombination = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'flex-combination-story' }, [
        h(Flex, {
          justify: 'center',
          children: [
            h(Card, {
              hoverable: true,
              style: { width: '620px' },
              styles: { body: { padding: 0, overflow: 'hidden' } },
              children: createElement(
                'div',
                {
                  style: {
                    display: 'flex',
                    justifyContent: 'space-between',
                  },
                },
                createElement('img', {
                  draggable: false,
                  alt: 'avatar',
                  src: 'https://zos.alipayobjects.com/rmsportal/jkjgkEfvpUPVyRjUImniVslZfWPnJuuZ.png',
                  style: { display: 'block', width: '273px' },
                }),
                createElement(
                  'div',
                  {
                    style: {
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'flex-end',
                      justifyContent: 'space-between',
                      padding: '32px',
                    },
                  },
                  createElement(
                    'h3',
                    null,
                    '“antd is an enterprise-class UI design language and React UI library.”'
                  ),
                  createElement(
                    'button',
                    {
                      type: 'button',
                      style: {
                        border: 'none',
                        borderRadius: '6px',
                        background: '#1677ff',
                        color: '#fff',
                        padding: '4px 15px',
                        cursor: 'pointer',
                      },
                    },
                    'Get Started'
                  )
                )
              ),
            }),
          ],
        }),
      ]),
  }),
};
