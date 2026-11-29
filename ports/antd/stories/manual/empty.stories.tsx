// @ts-nocheck
import { createElement } from 'react';
import { h } from 'vue';
import { Empty } from '../../src';

const meta = {
  title: 'Manual/Empty',
};

export default meta;

export const Basic = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'empty-manual-story' }, [
        h(
          'p',
          { 'data-testid': 'empty-story-marker' },
          'Empty manual coverage'
        ),
        h(Empty, { description: '暂无数据' }),
      ]),
  }),
};

export const DefaultEmpty = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'empty-default-story' }, [
        h('p', 'No Data'),
        h(Empty),
      ]),
  }),
};

export const SimpleDescription = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'empty-simple-story' }, [
        h(Empty, { description: '暂无数据' }),
      ]),
  }),
};

export const CustomizedContent = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'empty-customized-story' }, [
        h(Empty, {
          image:
            'https://gw.alipayobjects.com/zos/antfincdn/ZHrcdLPrvN/empty.svg',
          styles: { image: { height: 60 } },
          description: createElement(
            'span',
            null,
            'Customize ',
            createElement('a', { href: '#API' }, 'Description')
          ),
          children: createElement('button', { type: 'button' }, 'Create Now'),
        }),
      ]),
  }),
};
