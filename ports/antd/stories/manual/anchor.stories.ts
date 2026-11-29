import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { h } from 'vue';
import { Anchor, Col, Row } from '../../src';

const meta = {
  title: 'Manual/Anchor',
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'anchor-manual-story' }, [
        h(
          'p',
          { 'data-testid': 'anchor-story-marker' },
          'Anchor manual coverage'
        ),
        h(Anchor, {
          items: [{ key: 'overview', href: '#overview', title: '概览锚点' }],
        }),
      ]),
  }),
};

const sectionStyle = (background: string) => ({
  minHeight: '160px',
  padding: '16px',
  background,
});

const basicItems = [
  { key: 'part-1', href: '#part-1', title: 'Part 1' },
  { key: 'part-2', href: '#part-2', title: 'Part 2' },
  { key: 'part-3', href: '#part-3', title: 'Part 3' },
];

export const SectionLinks: Story = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'anchor-section-story' }, [
        h(Row, {
          children: [
            h(Col, {
              span: 16,
              children: [
                h(
                  'div',
                  { id: 'part-1', style: sectionStyle('rgba(255,0,0,0.04)') },
                  ['Part 1 section']
                ),
                h(
                  'div',
                  { id: 'part-2', style: sectionStyle('rgba(0,255,0,0.04)') },
                  ['Part 2 section']
                ),
                h(
                  'div',
                  {
                    id: 'part-3',
                    'data-testid': 'anchor-part-3',
                    style: sectionStyle('rgba(0,0,255,0.04)'),
                  },
                  ['Part 3 section']
                ),
              ],
            }),
            h(Col, {
              span: 8,
              children: h(Anchor, { items: basicItems }),
            }),
          ],
        }),
      ]),
  }),
};

export const HorizontalLinks: Story = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'anchor-horizontal-story' }, [
        h(Anchor, { direction: 'horizontal', items: basicItems }),
        h('div', { id: 'part-1', style: sectionStyle('rgba(255,0,0,0.04)') }, [
          'Part 1 section',
        ]),
        h('div', { id: 'part-2', style: sectionStyle('rgba(0,255,0,0.04)') }, [
          'Part 2 section',
        ]),
        h('div', { id: 'part-3', style: sectionStyle('rgba(0,0,255,0.04)') }, [
          'Part 3 section',
        ]),
      ]),
  }),
};

export const StaticNestedLinks: Story = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'anchor-static-story' }, [
        h(Anchor, {
          affix: false,
          items: [
            { key: '1', href: '#anchor-demo-basic', title: 'Basic demo' },
            { key: '2', href: '#anchor-demo-static', title: 'Static demo' },
            {
              key: '3',
              href: '#api',
              title: 'API',
              children: [
                { key: '4', href: '#anchor-props', title: 'Anchor Props' },
                { key: '5', href: '#link-props', title: 'Link Props' },
              ],
            },
          ],
        }),
        h(
          'div',
          {
            id: 'anchor-demo-basic',
            style: sectionStyle('rgba(255,0,0,0.04)'),
          },
          ['Basic demo section']
        ),
        h(
          'div',
          {
            id: 'anchor-demo-static',
            style: sectionStyle('rgba(0,255,0,0.04)'),
          },
          ['Static demo section']
        ),
        h('div', { id: 'api', style: sectionStyle('rgba(0,0,255,0.04)') }, [
          'API section',
        ]),
      ]),
  }),
};
