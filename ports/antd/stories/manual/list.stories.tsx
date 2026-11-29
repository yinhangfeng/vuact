// @ts-nocheck
import { createElement } from 'react';
import { h } from 'vue';
import { List } from '../../src';

const meta = {
  title: 'Manual/List',
};

export default meta;

const avatarData = [
  { title: 'Ant Design Title 1' },
  { title: 'Ant Design Title 2' },
  { title: 'Ant Design Title 3' },
  { title: 'Ant Design Title 4' },
];

const newsData = [
  'Racing car sprays burning fuel into crowd.',
  'Japanese princess to wed commoner.',
  'Australian walks 100km after outback crash.',
  'Man charged over missing wedding girl.',
  'Los Angeles battles huge wildfires.',
];

const gridData = [
  { title: 'Title 1' },
  { title: 'Title 2' },
  { title: 'Title 3' },
  { title: 'Title 4' },
];

const itemCard = (title) =>
  createElement(
    'article',
    {
      style: {
        border: '1px solid #f0f0f0',
        borderRadius: 8,
        padding: 16,
      },
    },
    createElement('h3', null, title),
    createElement('p', null, 'Card content')
  );

export const Basic = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'list-manual-story' }, [
        h('p', { 'data-testid': 'list-story-marker' }, 'List manual coverage'),
        h(List, {
          dataSource: ['任务一', '任务二'],
          renderItem: (item) => createElement('div', null, item),
        }),
      ]),
  }),
};

export const AvatarItems = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'list-avatar-story' }, [
        h(List, {
          itemLayout: 'horizontal',
          dataSource: avatarData,
          renderItem: (item, index) =>
            createElement(
              'article',
              {
                style: {
                  display: 'flex',
                  gap: 12,
                  padding: '12px 0',
                  borderBottom: '1px solid #f0f0f0',
                },
              },
              createElement('img', {
                alt: `avatar-${index}`,
                src: `data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="40" height="40"%3E%3Ccircle cx="20" cy="20" r="20" fill="%231677ff"/%3E%3Ctext x="14" y="26" fill="white"%3E${index}%3C/text%3E%3C/svg%3E`,
                style: { width: 40, height: 40, borderRadius: '50%' },
              }),
              createElement(
                'div',
                null,
                createElement('a', { href: 'https://ant.design' }, item.title),
                createElement(
                  'p',
                  null,
                  'Ant Design, a design language for background applications, is refined by Ant UED Team'
                )
              )
            ),
        }),
      ]),
  }),
};

export const SizeVariants = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'list-size-story' }, [
        h('h3', 'Default Size'),
        h(List, {
          header: createElement('div', null, 'Header'),
          footer: createElement('div', null, 'Footer'),
          bordered: true,
          dataSource: newsData,
          renderItem: (item) => createElement('div', null, '[ITEM] ', item),
        }),
        h('h3', 'Small Size'),
        h(List, {
          size: 'small',
          header: createElement('div', null, 'Header'),
          footer: createElement('div', null, 'Footer'),
          bordered: true,
          dataSource: newsData.slice(0, 2),
          renderItem: (item) => createElement('div', null, item),
        }),
        h('h3', 'Large Size'),
        h(List, {
          size: 'large',
          header: createElement('div', null, 'Header'),
          footer: createElement('div', null, 'Footer'),
          bordered: true,
          dataSource: newsData.slice(2, 4),
          renderItem: (item) => createElement('div', null, item),
        }),
      ]),
  }),
};

export const GridCards = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'list-grid-story' }, [
        h(List, {
          grid: { gutter: 16, column: 4 },
          dataSource: gridData,
          renderItem: (item) => itemCard(item.title),
        }),
      ]),
  }),
};
