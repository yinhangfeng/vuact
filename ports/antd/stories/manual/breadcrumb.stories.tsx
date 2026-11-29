// @ts-nocheck
import { createElement } from 'react';
import { h } from 'vue';
import { Breadcrumb } from '../../src';

const meta = {
  title: 'Manual/Breadcrumb',
};

export default meta;

const linkTitle = (text) => createElement('a', { href: '#' }, text);

export const Basic = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'breadcrumb-manual-story' }, [
        h(
          'p',
          { 'data-testid': 'breadcrumb-story-marker' },
          'Breadcrumb manual coverage'
        ),
        h(Breadcrumb, { items: [{ title: '首页' }, { title: '工作台' }] }),
      ]),
  }),
};

export const ItemLinks = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'breadcrumb-links-story' }, [
        h(Breadcrumb, {
          items: [
            { title: 'Home' },
            { title: linkTitle('Application Center') },
            { title: linkTitle('Application List') },
            { title: 'An Application' },
          ],
        }),
      ]),
  }),
};

export const CustomSeparator = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'breadcrumb-separator-story' }, [
        h(Breadcrumb, {
          separator: '>',
          items: [
            { title: 'Home' },
            { title: 'Application Center', href: '#' },
            { title: 'Application List', href: '#' },
            { title: 'An Application' },
          ],
        }),
      ]),
  }),
};

export const IconItems = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'breadcrumb-icon-story' }, [
        h(Breadcrumb, {
          items: [
            {
              href: '#',
              title: createElement('span', { 'aria-label': 'home icon' }, '⌂'),
            },
            {
              href: '#',
              title: createElement('span', null, '👤 Application List'),
            },
            { title: 'Application' },
          ],
        }),
      ]),
  }),
};

export const MenuItems = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'breadcrumb-menu-story' }, [
        h(Breadcrumb, {
          items: [
            { title: 'Ant Design' },
            { title: linkTitle('Component') },
            {
              title: linkTitle('General'),
              menu: {
                items: [
                  { key: '1', label: linkTitle('General') },
                  { key: '2', label: linkTitle('Layout') },
                  { key: '3', label: linkTitle('Navigation') },
                ],
              },
            },
            { title: 'Button' },
          ],
        }),
      ]),
  }),
};
