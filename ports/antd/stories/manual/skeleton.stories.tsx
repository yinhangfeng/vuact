// @ts-nocheck
import { createElement } from 'react';
import { h, ref } from 'vue';
import { Skeleton } from '../../src';

const meta = {
  title: 'Manual/Skeleton',
};

export default meta;

const content = createElement(
  'article',
  null,
  createElement(
    'h4',
    { style: { marginBottom: 16 } },
    'Ant Design, a design language'
  ),
  createElement(
    'p',
    null,
    'We supply a series of design principles, practical patterns and high quality design resources (Sketch and Axure), to help people create their product prototypes beautifully and efficiently.'
  )
);

export const Basic = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'skeleton-basic-story' }, [
        h(Skeleton, {
          paragraph: { rows: 3 },
        }),
      ]),
  }),
};

export const ActiveParagraph = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'skeleton-active-story' }, [
        h(Skeleton, {
          active: true,
          paragraph: { rows: 4 },
        }),
      ]),
  }),
};

export const LoadingContent = {
  render: () => ({
    setup: () => {
      const loading = ref(false);

      return () =>
        h(
          'section',
          {
            'data-testid': 'skeleton-content-story',
            style: {
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              width: '100%',
            },
          },
          [
            h(Skeleton, {
              loading: loading.value,
              active: true,
              children: content,
            }),
            h('div', { style: { display: 'flex', gap: '8px' } }, [
              h(
                'button',
                {
                  type: 'button',
                  disabled: loading.value,
                  onClick: () => {
                    loading.value = true;
                  },
                },
                'Show Skeleton'
              ),
              h(
                'button',
                {
                  type: 'button',
                  onClick: () => {
                    loading.value = false;
                  },
                },
                'Show Content'
              ),
            ]),
          ]
        );
    },
  }),
};
