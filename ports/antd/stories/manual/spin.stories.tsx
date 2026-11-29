// @ts-nocheck
import { createElement } from 'react';
import { h, ref } from 'vue';
import { Spin } from '../../src';

const meta = {
  title: 'Manual/Spin',
};

export default meta;

const alertCard = createElement(
  'article',
  {
    style: {
      border: '1px solid #91caff',
      borderRadius: 8,
      background: '#e6f4ff',
      padding: 16,
    },
  },
  createElement('h4', { style: { margin: '0 0 8px' } }, 'Alert message title'),
  createElement(
    'p',
    { style: { margin: 0 } },
    'Further details about the context of this alert.'
  )
);

export const Basic = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'spin-basic-story' }, [h(Spin)]),
  }),
};

export const SizeVariants = {
  render: () => ({
    setup: () => () =>
      h(
        'section',
        {
          'data-testid': 'spin-size-story',
          style: {
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
          },
        },
        [h(Spin, { size: 'small' }), h(Spin), h(Spin, { size: 'large' })]
      ),
  }),
};

export const NestedLoading = {
  render: () => ({
    setup: () => {
      const loading = ref(false);

      return () =>
        h(
          'section',
          {
            'data-testid': 'spin-nested-story',
            style: {
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            },
          },
          [
            h(
              'p',
              { 'data-testid': 'spin-loading-state' },
              loading.value ? 'loading' : 'idle'
            ),
            h(Spin, {
              spinning: loading.value,
              tip: 'Loading...',
              children: alertCard,
            }),
            h(
              'button',
              {
                type: 'button',
                onClick: () => {
                  loading.value = !loading.value;
                },
              },
              'Toggle loading'
            ),
          ]
        );
    },
  }),
};
