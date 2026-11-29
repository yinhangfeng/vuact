// @ts-nocheck
import { h } from 'vue';
import { Watermark } from '../../src';

const meta = {
  title: 'Manual/Watermark',
};

export default meta;

// Basic 复刻 upstream demo/basic.tsx：单行水印
export const Basic = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'watermark-basic-story' }, [
        h(Watermark, {
          content: 'Ant Design',
          children: h('div', { style: { height: '500px' } }),
        }),
      ]),
  }),
};

// MultiLine 复刻 upstream demo/multi-line.tsx：双行水印
export const MultiLine = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'watermark-multi-line-story' }, [
        h(Watermark, {
          content: ['Ant Design', 'Happy Working'],
          children: h('div', { style: { height: '500px' } }),
        }),
      ]),
  }),
};

// Image 自定义场景：Watermark 包裹真实可见的内容（参考 custom.tsx 的简化版）
export const Image = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'watermark-image-story' }, [
        h(Watermark, {
          content: 'Vuact',
          font: { color: 'rgba(0, 0, 0, 0.25)', fontSize: 16 },
          rotate: -22,
          gap: [100, 100],
          children: h(
            'div',
            { style: { padding: '24px', minHeight: '300px' } },
            [
              h('h3', null, 'Vuact Watermark wraps any content'),
              h('p', null, '水印内容区域：可以包裹任意 Vue / React 节点。'),
            ]
          ),
        }),
      ]),
  }),
};
