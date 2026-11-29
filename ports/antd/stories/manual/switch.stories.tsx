// @ts-nocheck
import { createElement } from 'react';
import { h, ref } from 'vue';
import { Switch } from '../../src';

// 用内联 SVG 表达 check / close 图标，避免引入 antd port 未声明的 @ant-design/icons 依赖。
const checkIcon = createElement(
  'span',
  { className: 'anticon anticon-check', role: 'img', 'aria-label': 'check' },
  createElement(
    'svg',
    {
      viewBox: '64 64 896 896',
      width: '1em',
      height: '1em',
      fill: 'currentColor',
    },
    createElement('path', {
      d: 'M912 190h-69.9c-9.8 0-19.1 4.5-25.1 12.2L404.7 724.5 207 474a32 32 0 00-25.1-12.2H112c-6.7 0-10.4 7.7-6.3 12.9l273.9 347c12.8 16.2 37.4 16.2 50.3 0l488.4-618.9c4.1-5.1.4-12.8-6.3-12.8z',
    })
  )
);

const closeIcon = createElement(
  'span',
  { className: 'anticon anticon-close', role: 'img', 'aria-label': 'close' },
  createElement(
    'svg',
    {
      viewBox: '64 64 896 896',
      width: '1em',
      height: '1em',
      fill: 'currentColor',
    },
    createElement('path', {
      d: 'M563.8 512l262.5-312.9c4.4-5.2.7-13.1-6.1-13.1h-79.8c-4.7 0-9.2 2.1-12.3 5.7L511.6 449.8 295.1 191.7c-3-3.6-7.5-5.7-12.3-5.7H203c-6.8 0-10.5 7.9-6.1 13.1L459.4 512 196.9 824.9A7.95 7.95 0 00203 838h79.8c4.7 0 9.2-2.1 12.3-5.7l216.5-258.1 216.5 258.1c3 3.6 7.5 5.7 12.3 5.7h79.8c6.8 0 10.5-7.9 6.1-13.1L563.8 512z',
    })
  )
);

const meta = {
  title: 'Manual/Switch',
};

export default meta;

export const Basic = {
  render: () => ({
    setup: () => {
      const checked = ref(true);

      return () =>
        h(
          'section',
          {
            'data-testid': 'switch-basic-story',
            style: { display: 'flex', flexDirection: 'column', gap: '12px' },
          },
          [
            h(
              'p',
              { 'data-testid': 'switch-checked-state' },
              `checked: ${checked.value}`
            ),
            h(Switch, {
              checked: checked.value,
              'onUpdate:checked': (next) => {
                checked.value = next;
              },
            }),
          ]
        );
    },
  }),
};

export const SizeAndLoading = {
  render: () => ({
    setup: () => () =>
      h(
        'section',
        {
          'data-testid': 'switch-size-loading-story',
          style: { display: 'flex', flexDirection: 'column', gap: '12px' },
        },
        [
          h(Switch, { defaultChecked: true }),
          h(Switch, { size: 'small', defaultChecked: true }),
          h(Switch, { loading: true, defaultChecked: true }),
          h(Switch, { size: 'small', loading: true }),
        ]
      ),
  }),
};

export const TextAndIcon = {
  render: () => ({
    setup: () => () =>
      h(
        'section',
        {
          'data-testid': 'switch-text-icon-story',
          style: { display: 'flex', flexDirection: 'column', gap: '12px' },
        },
        [
          h(Switch, {
            checkedChildren: '开启',
            unCheckedChildren: '关闭',
            defaultChecked: true,
          }),
          h(Switch, {
            checkedChildren: '1',
            unCheckedChildren: '0',
          }),
          h(Switch, {
            checkedChildren: checkIcon,
            unCheckedChildren: closeIcon,
            defaultChecked: true,
          }),
        ]
      ),
  }),
};
