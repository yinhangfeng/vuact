// @ts-nocheck
import { h } from 'vue';
import { Col, Divider, Row } from '../../src';

const meta = {
  title: 'Manual/Col',
};

export default meta;

const boxStyle = {
  background: '#1677ff',
  color: '#fff',
  minHeight: '32px',
  lineHeight: '32px',
  textAlign: 'center',
  marginBottom: '8px',
};

const renderCol = (props, text) =>
  h(Col, {
    ...props,
    children: h('div', { style: boxStyle }, text),
  });

export const Basic = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'col-manual-story' }, [
        h('p', { 'data-testid': 'col-story-marker' }, 'Col manual coverage'),
        h(Col, { span: 12, children: '栅格列内容' }),
      ]),
  }),
};

export const SpanGrid = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'col-span-grid-story' }, [
        h(Row, { children: [renderCol({ span: 24 }, 'col-24')] }),
        h(Row, {
          children: [
            renderCol({ span: 12 }, 'col-12'),
            renderCol({ span: 12 }, 'col-12'),
          ],
        }),
        h(Row, {
          children: [
            renderCol({ span: 8 }, 'col-8'),
            renderCol({ span: 8 }, 'col-8'),
            renderCol({ span: 8 }, 'col-8'),
          ],
        }),
        h(Row, {
          children: [
            renderCol({ span: 6 }, 'col-6'),
            renderCol({ span: 6 }, 'col-6'),
            renderCol({ span: 6 }, 'col-6'),
            renderCol({ span: 6 }, 'col-6'),
          ],
        }),
      ]),
  }),
};

export const GutterGrid = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'col-gutter-grid-story' }, [
        h(Divider, { titlePlacement: 'start', children: 'Horizontal' }),
        h(Row, {
          gutter: 16,
          children: Array.from({ length: 4 }, (_, index) =>
            renderCol({ span: 6, key: `horizontal-${index}` }, 'col-6')
          ),
        }),
        h(Divider, { titlePlacement: 'start', children: 'Vertical' }),
        h(Row, {
          gutter: [16, 24],
          children: Array.from({ length: 8 }, (_, index) =>
            renderCol({ span: 6, key: `vertical-${index}` }, 'col-6')
          ),
        }),
      ]),
  }),
};

export const OffsetGrid = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'col-offset-grid-story' }, [
        h(Row, {
          children: [
            renderCol({ span: 8 }, 'col-8'),
            renderCol({ span: 8, offset: 8 }, 'col-8 offset-8'),
          ],
        }),
        h(Row, {
          children: [
            renderCol({ span: 6, offset: 6 }, 'col-6 col-offset-6'),
            renderCol({ span: 6, offset: 6 }, 'col-6 col-offset-6'),
          ],
        }),
        h(Row, {
          children: [renderCol({ span: 12, offset: 6 }, 'col-12 col-offset-6')],
        }),
      ]),
  }),
};

export const OrderGrid = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'col-order-grid-story' }, [
        h(Row, {
          children: [
            renderCol({ span: 6, order: 4 }, '1 col-order-4'),
            renderCol({ span: 6, order: 3 }, '2 col-order-3'),
            renderCol({ span: 6, order: 2 }, '3 col-order-2'),
            renderCol({ span: 6, order: 1 }, '4 col-order-1'),
          ],
        }),
        h(Row, {
          children: [
            renderCol(
              { span: 6, xs: { order: 1 }, sm: { order: 2 } },
              '1 col-order-responsive'
            ),
            renderCol(
              { span: 6, xs: { order: 2 }, sm: { order: 1 } },
              '2 col-order-responsive'
            ),
          ],
        }),
      ]),
  }),
};
