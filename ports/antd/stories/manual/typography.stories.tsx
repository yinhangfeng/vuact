// @ts-nocheck
import { createElement, Fragment } from 'react';
import { Typography as ReactTypography } from 'antd';
import { h } from 'vue';
import { Typography } from '../../src';

const meta = {
  title: 'Manual/Typography',
};

export default meta;

const { Title, Paragraph, Text, Link } = ReactTypography;

const re = createElement;

// Basic 复刻 upstream demo/basic.tsx 的 Title/Paragraph/Text/Link 组合
export const Basic = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'typography-basic-story' }, [
        h(Typography, {
          children: re(
            Fragment,
            null,
            re(Title, null, 'Introduction'),
            re(
              Paragraph,
              null,
              'In the process of internal desktop applications development, many different design specs and implementations would be involved, which might cause designers and developers difficulties and duplication and reduce the efficiency of development.'
            ),
            re(
              Paragraph,
              null,
              'After massive project practice and summaries, Ant Design, a design language for background applications, is refined by Ant UED Team, which aims to ',
              re(
                Text,
                { strong: true },
                'uniform the user interface specs for internal background projects, lower the unnecessary cost of design differences and implementation and liberate the resources of design and front-end development'
              ),
              '.'
            ),
            re(Title, { level: 2 }, 'Guidelines and Resources'),
            re(
              Paragraph,
              null,
              'We supply a series of design principles, practical patterns and high quality design resources (',
              re(Text, { code: true }, 'Sketch'),
              ' and ',
              re(Text, { code: true }, 'Axure'),
              '), to help people create their product prototypes beautifully and efficiently.'
            ),
            re(
              Paragraph,
              null,
              'Press ',
              re(Text, { keyboard: true }, 'Esc'),
              ' to exit...'
            )
          ),
        }),
      ]),
  }),
};

// TextStyles 复刻 upstream demo/text.tsx 的多种 type 与变体
export const TextStyles = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'typography-text-styles-story' }, [
        h(Typography, {
          children: re(
            Fragment,
            null,
            re(Paragraph, null, re(Text, null, 'Ant Design (default)')),
            re(
              Paragraph,
              null,
              re(Text, { type: 'secondary' }, 'Ant Design (secondary)')
            ),
            re(
              Paragraph,
              null,
              re(Text, { type: 'success' }, 'Ant Design (success)')
            ),
            re(
              Paragraph,
              null,
              re(Text, { type: 'warning' }, 'Ant Design (warning)')
            ),
            re(
              Paragraph,
              null,
              re(Text, { type: 'danger' }, 'Ant Design (danger)')
            ),
            re(Paragraph, null, re(Text, { mark: true }, 'Ant Design (mark)')),
            re(Paragraph, null, re(Text, { code: true }, 'Ant Design (code)')),
            re(
              Paragraph,
              null,
              re(Text, { keyboard: true }, 'Ant Design (keyboard)')
            ),
            re(
              Paragraph,
              null,
              re(Text, { underline: true }, 'Ant Design (underline)')
            ),
            re(
              Paragraph,
              null,
              re(Text, { delete: true }, 'Ant Design (delete)')
            ),
            re(
              Paragraph,
              null,
              re(Text, { strong: true }, 'Ant Design (strong)')
            ),
            re(
              Paragraph,
              null,
              re(Text, { italic: true }, 'Ant Design (italic)')
            ),
            re(
              Paragraph,
              null,
              re(
                Link,
                { href: 'https://ant.design', target: '_blank' },
                'Ant Design (Link)'
              )
            )
          ),
        }),
      ]),
  }),
};

// Titles 复刻 upstream demo/title.tsx 的五级标题
export const Titles = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'typography-titles-story' }, [
        h(Typography, {
          children: re(
            Fragment,
            null,
            re(Title, null, 'h1. Ant Design'),
            re(Title, { level: 2 }, 'h2. Ant Design'),
            re(Title, { level: 3 }, 'h3. Ant Design'),
            re(Title, { level: 4 }, 'h4. Ant Design'),
            re(Title, { level: 5 }, 'h5. Ant Design')
          ),
        }),
      ]),
  }),
};
