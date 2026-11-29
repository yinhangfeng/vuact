// @ts-nocheck
import { createElement } from 'react';
import { h } from 'vue';
import { Tag } from '../../src';

const meta = {
  title: 'Manual/Tag',
};

export default meta;

// 内联 SVG 表达图标，避免 port 引入未声明的 @ant-design/icons 依赖。
const inlineIcon = (className, path) =>
  createElement(
    'span',
    { className: `anticon ${className}`, role: 'img', 'aria-label': className },
    createElement(
      'svg',
      {
        viewBox: '64 64 896 896',
        width: '1em',
        height: '1em',
        fill: 'currentColor',
      },
      createElement('path', { d: path })
    )
  );

const closeCirclePath =
  'M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm165.4 618.2l-66-.3L512 563.4l-99.3 118.4-66.1.3c-4.4 0-8-3.5-8-8 0-1.9.7-3.7 1.9-5.2l130.1-155L340.5 359a8.32 8.32 0 01-1.9-5.2c0-4.4 3.6-8 8-8l66.1.3L512 464.6l99.3-118.4 66-.3c4.4 0 8 3.5 8 8 0 1.9-.7 3.7-1.9 5.2L553.5 514l130 155c1.2 1.5 1.9 3.3 1.9 5.2 0 4.4-3.6 8-8 8z';

const checkCirclePath =
  'M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm193.5 301.7l-210.6 292a31.8 31.8 0 01-51.7 0L318.5 484.9c-3.8-5.3 0-12.7 6.5-12.7h46.9c10.2 0 19.9 4.9 25.9 13.3l71.2 98.8 157.2-218c6-8.3 15.6-13.3 25.9-13.3H699c6.5 0 10.3 7.4 6.5 12.7z';

const exclamationCirclePath =
  'M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm-32 232c0-4.4 3.6-8 8-8h48c4.4 0 8 3.6 8 8v272c0 4.4-3.6 8-8 8h-48c-4.4 0-8-3.6-8-8V296zm32 440a48.01 48.01 0 010-96 48.01 48.01 0 010 96z';

const syncPath =
  'M168 504.2c1-43.7 10-86.1 26.9-126 17.3-41 42.1-77.7 73.7-109.4S337 212.3 378 195c42.4-17.9 87.4-27 133.9-27s91.5 9.1 133.8 27A341.5 341.5 0 01755 268.8c9.9 9.9 19.2 20.4 27.8 31.4l-60.2 47a8 8 0 003 14.1l175.7 43c5 1.2 9.9-2.6 9.9-7.7l.8-180.9c0-6.7-7.7-10.4-12.9-6.3l-56.4 44.1C765.8 155.1 646.2 92 511.8 92 282.7 92 96.3 275.6 92 503.8a8 8 0 008 8.2h60c4.4 0 7.9-3.5 8-7.8zm756 7.8h-60c-4.4 0-7.9 3.5-8 7.8-1 43.7-10 86.1-26.9 126-17.3 41-42.1 77.8-73.7 109.4A342.45 342.45 0 01512.1 856a342.24 342.24 0 01-243.2-100.8c-9.9-9.9-19.2-20.4-27.8-31.4l60.2-47a8 8 0 00-3-14.1l-175.7-43c-5-1.2-9.9 2.6-9.9 7.7l-.7 181c0 6.7 7.7 10.4 12.9 6.3l56.4-44.1C258.2 868.9 377.8 932 512.2 932c229.2 0 415.5-183.7 419.8-411.8a8 8 0 00-8-8.2z';

const clockPath =
  'M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm176.5 585.7l-28.6 39c-3.2 4.4-9.4 5.3-13.7 2.1L482.7 568.2c-2.1-1.5-3.3-4-3.3-6.5V232c0-5.4 4.4-9.7 9.7-9.7H538c5.4 0 9.7 4.3 9.7 9.7v311.7l132.7 96.3c4.4 3.2 5.4 9.4 2.1 13.7z';

export const Basic = {
  render: () => ({
    setup: () => () =>
      h(
        'section',
        {
          'data-testid': 'tag-basic-story',
          style: {
            display: 'flex',
            gap: '8px',
            alignItems: 'center',
            flexWrap: 'wrap',
          },
        },
        [
          h(Tag, { children: 'Tag 1' }),
          h(Tag, {
            children: createElement(
              'a',
              {
                href: 'https://example.com',
                target: '_blank',
                rel: 'noopener noreferrer',
              },
              'Link'
            ),
          }),
          h(Tag, {
            closeIcon: true,
            onClose: (e) => e.preventDefault(),
            children: 'Prevent Default',
          }),
          h(Tag, {
            closeIcon: inlineIcon('anticon-close-circle', closeCirclePath),
            children: 'Tag 2',
          }),
          h(Tag, {
            closable: {
              closeIcon: inlineIcon('anticon-delete', closeCirclePath),
              'aria-label': 'Close Button',
            },
            children: 'Tag 3',
          }),
        ]
      ),
  }),
};

const variants = ['filled', 'solid', 'outlined'];
const presets = [
  'magenta',
  'red',
  'volcano',
  'orange',
  'gold',
  'lime',
  'green',
  'cyan',
  'blue',
  'geekblue',
  'purple',
];
const customs = ['#f50', '#2db7f5', '#87d068', '#108ee9'];

export const Colorful = {
  render: () => ({
    setup: () => () =>
      h(
        'section',
        {
          'data-testid': 'tag-colorful-story',
          style: { display: 'flex', flexDirection: 'column', gap: '12px' },
        },
        [
          ...variants.flatMap((variant) => [
            h('h4', { style: { margin: 0 } }, `Presets (${variant})`),
            h(
              'div',
              {
                style: {
                  display: 'flex',
                  gap: '8px',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                },
              },
              presets.map((color) =>
                h(Tag, {
                  key: `${variant}-${color}`,
                  color,
                  variant,
                  children: color,
                })
              )
            ),
          ]),
          ...variants.flatMap((variant) => [
            h('h4', { style: { margin: 0 } }, `Custom (${variant})`),
            h(
              'div',
              {
                style: {
                  display: 'flex',
                  gap: '8px',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                },
              },
              customs.map((color) =>
                h(Tag, {
                  key: `${variant}-${color}`,
                  color,
                  variant,
                  children: color,
                })
              )
            ),
          ]),
        ]
      ),
  }),
};

const statusItems = [
  {
    status: 'success',
    icon: inlineIcon('anticon-check-circle', checkCirclePath),
  },
  { status: 'processing', icon: inlineIcon('anticon-sync', syncPath) },
  {
    status: 'warning',
    icon: inlineIcon('anticon-exclamation-circle', exclamationCirclePath),
  },
  {
    status: 'error',
    icon: inlineIcon('anticon-close-circle', closeCirclePath),
  },
  { status: 'default', icon: inlineIcon('anticon-clock-circle', clockPath) },
];

export const Status = {
  render: () => ({
    setup: () => () =>
      h(
        'section',
        {
          'data-testid': 'tag-status-story',
          style: { display: 'flex', flexDirection: 'column', gap: '12px' },
        },
        variants.flatMap((variant) => [
          h('h4', { style: { margin: 0 } }, `Status (${variant})`),
          h(
            'div',
            {
              style: {
                display: 'flex',
                gap: '8px',
                flexWrap: 'wrap',
                alignItems: 'center',
              },
            },
            statusItems.map(({ status, icon }) =>
              h(Tag, {
                key: `${variant}-${status}`,
                color: status,
                icon,
                variant,
                children: status,
              })
            )
          ),
        ])
      ),
  }),
};
