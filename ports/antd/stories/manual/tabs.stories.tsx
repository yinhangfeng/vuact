// @ts-nocheck
import { createElement } from 'react';
import { h, ref } from 'vue';
import { Tabs } from '../../src';

// 用内联 SVG 圆点替代 @ant-design/icons，避免引入 port 未声明的依赖。
const dotIcon = (color) =>
  createElement(
    'span',
    {
      className: 'anticon',
      role: 'img',
      'aria-label': 'dot',
      style: { color },
    },
    createElement(
      'svg',
      {
        viewBox: '0 0 24 24',
        width: '1em',
        height: '1em',
        fill: 'currentColor',
      },
      createElement('circle', { cx: 12, cy: 12, r: 6 })
    )
  );

const meta = {
  title: 'Manual/Tabs',
};

export default meta;

const basicItems = [
  { key: '1', label: 'Tab 1', children: 'Content of Tab Pane 1' },
  { key: '2', label: 'Tab 2', children: 'Content of Tab Pane 2' },
  { key: '3', label: 'Tab 3', children: 'Content of Tab Pane 3' },
];

export const Basic = {
  render: () => ({
    setup: () => {
      const active = ref('1');

      return () =>
        h(
          'section',
          {
            'data-testid': 'tabs-basic-story',
            style: { display: 'flex', flexDirection: 'column', gap: '12px' },
          },
          [
            h(
              'p',
              { 'data-testid': 'tabs-active-key' },
              `active: ${active.value}`
            ),
            h(Tabs, {
              activeKey: active.value,
              'onUpdate:activeKey': (key) => {
                active.value = key;
              },
              items: basicItems,
            }),
          ]
        );
    },
  }),
};

const disabledItems = [
  { key: '1', label: 'Tab 1', children: 'Tab 1' },
  { key: '2', label: 'Tab 2', children: 'Tab 2', disabled: true },
  { key: '3', label: 'Tab 3', children: 'Tab 3' },
];

export const Disabled = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'tabs-disabled-story' }, [
        h(Tabs, {
          defaultActiveKey: '1',
          items: disabledItems,
        }),
      ]),
  }),
};

const sizeItems = [
  {
    key: '1',
    label: 'Tab 1',
    children: 'Content of tab 1',
    icon: dotIcon('#1677ff'),
  },
  {
    key: '2',
    label: 'Tab 2',
    children: 'Content of tab 2',
    icon: dotIcon('#52c41a'),
  },
  {
    key: '3',
    label: 'Tab 3',
    children: 'Content of tab 3',
  },
];

export const SizeAndType = {
  render: () => ({
    setup: () => () =>
      h(
        'section',
        {
          'data-testid': 'tabs-size-type-story',
          style: { display: 'flex', flexDirection: 'column', gap: '24px' },
        },
        [
          h(Tabs, {
            defaultActiveKey: '1',
            size: 'small',
            items: sizeItems,
          }),
          h(Tabs, {
            defaultActiveKey: '1',
            size: 'small',
            type: 'card',
            items: sizeItems,
          }),
        ]
      ),
  }),
};
