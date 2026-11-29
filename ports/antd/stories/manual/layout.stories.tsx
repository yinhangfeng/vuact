// @ts-nocheck
import { createElement } from 'react';
import { h, ref } from 'vue';
import { Button, Layout } from '../../src';

const meta = {
  title: 'Manual/Layout',
};

export default meta;

const regionStyle = (background, lineHeight = '64px') => ({
  textAlign: 'center',
  color: '#fff',
  minHeight: lineHeight,
  lineHeight,
  background,
});

const layoutBlock = (...children) =>
  createElement(
    'section',
    {
      style: {
        borderRadius: 8,
        overflow: 'hidden',
        width: 'calc(50% - 8px)',
        maxWidth: 'calc(50% - 8px)',
        minWidth: 280,
      },
    },
    ...children
  );

export const Basic = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'layout-manual-story' }, [
        h(
          'p',
          { 'data-testid': 'layout-story-marker' },
          'Layout manual coverage'
        ),
        h(Layout, { children: '布局内容区域' }),
      ]),
  }),
};

export const RegionGrid = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'layout-region-grid-story' }, [
        h(Layout, {
          children: createElement(
            'div',
            {
              style: {
                display: 'flex',
                flexWrap: 'wrap',
                gap: '16px',
              },
            },
            layoutBlock(
              createElement(
                'header',
                { style: regionStyle('#4096ff') },
                'Header'
              ),
              createElement(
                'main',
                { style: regionStyle('#0958d9', '120px') },
                'Content'
              ),
              createElement(
                'footer',
                { style: regionStyle('#4096ff') },
                'Footer'
              )
            ),
            layoutBlock(
              createElement(
                'header',
                { style: regionStyle('#4096ff') },
                'Header'
              ),
              createElement(
                'div',
                { style: { display: 'flex' } },
                createElement(
                  'aside',
                  {
                    style: {
                      ...regionStyle('#1677ff', '120px'),
                      width: '25%',
                    },
                  },
                  'Sider'
                ),
                createElement(
                  'main',
                  {
                    style: {
                      ...regionStyle('#0958d9', '120px'),
                      flex: 1,
                    },
                  },
                  'Content'
                )
              ),
              createElement(
                'footer',
                { style: regionStyle('#4096ff') },
                'Footer'
              )
            )
          ),
        }),
      ]),
  }),
};

export const CollapsibleShell = {
  render: () => ({
    setup: () => {
      const collapsed = ref(false);

      return () =>
        h('section', { 'data-testid': 'layout-collapsible-story' }, [
          h(
            'p',
            { 'data-testid': 'layout-collapsed-state' },
            collapsed.value ? 'collapsed' : 'expanded'
          ),
          h(Layout, {
            children: createElement(
              'div',
              {
                style: {
                  display: 'flex',
                  minHeight: 280,
                  borderRadius: 8,
                  overflow: 'hidden',
                },
              },
              createElement(
                'aside',
                {
                  style: {
                    width: collapsed.value ? 80 : 180,
                    transition: 'width 0.2s',
                    color: '#fff',
                    background: '#001529',
                    padding: 16,
                  },
                },
                createElement(
                  'div',
                  null,
                  collapsed.value ? 'Nav' : 'nav 1 / nav 2 / nav 3'
                )
              ),
              createElement(
                'main',
                { style: { flex: 1, background: '#f5f5f5' } },
                createElement(
                  'header',
                  {
                    style: {
                      height: 64,
                      padding: 12,
                      background: '#fff',
                    },
                  },
                  createElement('span', null, 'Toggle sider')
                ),
                createElement(
                  'section',
                  {
                    style: {
                      margin: 16,
                      padding: 24,
                      minHeight: 160,
                      background: '#fff',
                    },
                  },
                  'Content'
                )
              )
            ),
          }),
          h(Button, {
            style: { marginTop: '12px' },
            onClick: () => {
              collapsed.value = !collapsed.value;
            },
            children: 'Toggle sider',
          }),
        ]);
    },
  }),
};
