// @ts-nocheck
import { createElement } from 'react';
import { h, ref } from 'vue';
import { Card, Switch } from '../../src';

const meta = {
  title: 'Manual/Card',
};

export default meta;

const cardContent = (...lines) =>
  createElement(
    'div',
    null,
    lines.map((line, index) =>
      createElement('p', { key: `${line}-${index}` }, line)
    )
  );

const moreLink = createElement('a', { href: '#' }, 'More');

export const Basic = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'card-manual-story' }, [
        h('p', { 'data-testid': 'card-story-marker' }, 'Card manual coverage'),
        h(Card, { title: '项目概览', children: '本周活跃用户增长' }),
      ]),
  }),
};

export const SizeVariants = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'card-size-story' }, [
        h(
          'div',
          { style: { display: 'flex', flexDirection: 'column', gap: '16px' } },
          [
            h(Card, {
              title: 'Default size card',
              extra: moreLink,
              style: { width: '300px' },
              children: cardContent(
                'Card content',
                'Card content',
                'Card content'
              ),
            }),
            h(Card, {
              size: 'small',
              title: 'Small size card',
              extra: moreLink,
              style: { width: '300px' },
              children: cardContent(
                'Card content',
                'Card content',
                'Card content'
              ),
            }),
          ]
        ),
      ]),
  }),
};

export const InnerCards = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'card-inner-story' }, [
        h(Card, {
          title: 'Card title',
          children: createElement(
            'div',
            null,
            createElement(
              'section',
              {
                className: 'ant-card ant-card-type-inner',
                style: { border: '1px solid #f0f0f0', borderRadius: 8 },
              },
              createElement('h3', null, 'Inner Card title'),
              createElement('p', null, 'Inner Card content'),
              moreLink
            ),
            createElement(
              'section',
              {
                className: 'ant-card ant-card-type-inner',
                style: {
                  border: '1px solid #f0f0f0',
                  borderRadius: 8,
                  marginTop: 16,
                },
              },
              createElement('h3', null, 'Inner Card title'),
              createElement('p', null, 'Inner Card content'),
              moreLink
            )
          ),
        }),
      ]),
  }),
};

export const LoadingControls = {
  render: () => ({
    setup: () => {
      const loading = ref(true);

      return () =>
        h('section', { 'data-testid': 'card-loading-story' }, [
          h(Switch, {
            checked: !loading.value,
            onChange: (checked) => {
              loading.value = !checked;
            },
          }),
          h(
            'p',
            { 'data-testid': 'card-loading-state' },
            loading.value ? 'loading' : 'loaded'
          ),
          h(Card, {
            loading: loading.value,
            actions: [
              createElement('span', { key: 'edit' }, 'edit'),
              createElement('span', { key: 'setting' }, 'setting'),
              createElement('span', { key: 'ellipsis' }, 'ellipsis'),
            ],
            style: { minWidth: '300px' },
            children: createElement(
              'article',
              null,
              createElement('h3', null, 'Card title'),
              createElement('p', null, 'This is the description'),
              createElement('p', null, 'This is the description')
            ),
          }),
        ]);
    },
  }),
};
