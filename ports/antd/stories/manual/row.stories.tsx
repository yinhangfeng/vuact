// @ts-nocheck
import { h } from 'vue';
import { Col, Divider, Row } from '../../src';

const meta = {
  title: 'Manual/Row',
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

const demoBox = (text, height = 32) =>
  h(
    'p',
    {
      style: {
        ...boxStyle,
        minHeight: `${height}px`,
        lineHeight: `${height}px`,
      },
    },
    text
  );

const renderCol = (props, text, height) =>
  h(Col, {
    ...props,
    children: demoBox(text, height),
  });

export const Basic = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'row-basic-story' }, [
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

export const Alignments = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'row-alignments-story' }, [
        h(Divider, { titlePlacement: 'start', children: 'Align Top' }),
        h(Row, {
          justify: 'center',
          align: 'top',
          children: [
            renderCol({ span: 4 }, 'col-4', 100),
            renderCol({ span: 4 }, 'col-4', 50),
            renderCol({ span: 4 }, 'col-4', 120),
            renderCol({ span: 4 }, 'col-4', 80),
          ],
        }),
        h(Divider, { titlePlacement: 'start', children: 'Align Middle' }),
        h(Row, {
          justify: 'space-around',
          align: 'middle',
          children: [
            renderCol({ span: 4 }, 'col-4', 100),
            renderCol({ span: 4 }, 'col-4', 50),
            renderCol({ span: 4 }, 'col-4', 120),
            renderCol({ span: 4 }, 'col-4', 80),
          ],
        }),
        h(Divider, { titlePlacement: 'start', children: 'Align Bottom' }),
        h(Row, {
          justify: 'space-between',
          align: 'bottom',
          children: [
            renderCol({ span: 4 }, 'col-4', 100),
            renderCol({ span: 4 }, 'col-4', 50),
            renderCol({ span: 4 }, 'col-4', 120),
            renderCol({ span: 4 }, 'col-4', 80),
          ],
        }),
      ]),
  }),
};

export const OrderedColumns = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'row-ordered-story' }, [
        h(Divider, { titlePlacement: 'start', children: 'Normal' }),
        h(Row, {
          children: [
            renderCol({ span: 6, order: 4 }, '1 col-order-4'),
            renderCol({ span: 6, order: 3 }, '2 col-order-3'),
            renderCol({ span: 6, order: 2 }, '3 col-order-2'),
            renderCol({ span: 6, order: 1 }, '4 col-order-1'),
          ],
        }),
        h(Divider, { titlePlacement: 'start', children: 'Responsive' }),
        h(Row, {
          children: [
            renderCol(
              {
                span: 6,
                xs: { order: 1 },
                sm: { order: 2 },
                md: { order: 3 },
                lg: { order: 4 },
              },
              '1 col-order-responsive'
            ),
            renderCol(
              {
                span: 6,
                xs: { order: 2 },
                sm: { order: 1 },
                md: { order: 4 },
                lg: { order: 3 },
              },
              '2 col-order-responsive'
            ),
            renderCol(
              {
                span: 6,
                xs: { order: 3 },
                sm: { order: 4 },
                md: { order: 2 },
                lg: { order: 1 },
              },
              '3 col-order-responsive'
            ),
            renderCol(
              {
                span: 6,
                xs: { order: 4 },
                sm: { order: 3 },
                md: { order: 1 },
                lg: { order: 2 },
              },
              '4 col-order-responsive'
            ),
          ],
        }),
      ]),
  }),
};
