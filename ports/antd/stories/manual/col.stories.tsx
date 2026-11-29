import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Col, Divider, Row } from '../../src';

const meta: Meta = {
  title: 'Manual/Col',
};

export default meta;

type Story = StoryObj;

const boxStyle = {
  background: '#1677ff',
  color: '#fff',
  minHeight: '32px',
  lineHeight: '32px',
  textAlign: 'center',
  marginBottom: '8px',
} as const;

const renderCol = (props: Record<string, unknown>, text: string) => (
  <Col {...props}>
    <div style={boxStyle}>{text}</div>
  </Col>
);

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="col-manual-story">
        <p data-testid="col-story-marker">Col manual coverage</p>
        <Col span={12}>栅格列内容</Col>
      </section>
    ),
  }),
};

export const SpanGrid: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="col-span-grid-story">
        <Row>{[renderCol({ span: 24 }, 'col-24')]}</Row>
        <Row>
          {[
            renderCol({ span: 12 }, 'col-12'),
            renderCol({ span: 12 }, 'col-12'),
          ]}
        </Row>
        <Row>
          {[
            renderCol({ span: 8 }, 'col-8'),
            renderCol({ span: 8 }, 'col-8'),
            renderCol({ span: 8 }, 'col-8'),
          ]}
        </Row>
        <Row>
          {[
            renderCol({ span: 6 }, 'col-6'),
            renderCol({ span: 6 }, 'col-6'),
            renderCol({ span: 6 }, 'col-6'),
            renderCol({ span: 6 }, 'col-6'),
          ]}
        </Row>
      </section>
    ),
  }),
};

export const GutterGrid: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="col-gutter-grid-story">
        <Divider titlePlacement="start">Horizontal</Divider>
        <Row gutter={16}>
          {Array.from({ length: 4 }, (_, index) =>
            renderCol({ span: 6, key: `horizontal-${index}` }, 'col-6')
          )}
        </Row>
        <Divider titlePlacement="start">Vertical</Divider>
        <Row gutter={[16, 24]}>
          {Array.from({ length: 8 }, (_, index) =>
            renderCol({ span: 6, key: `vertical-${index}` }, 'col-6')
          )}
        </Row>
      </section>
    ),
  }),
};

export const OffsetGrid: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="col-offset-grid-story">
        <Row>
          {[
            renderCol({ span: 8 }, 'col-8'),
            renderCol({ span: 8, offset: 8 }, 'col-8 offset-8'),
          ]}
        </Row>
        <Row>
          {[
            renderCol({ span: 6, offset: 6 }, 'col-6 col-offset-6'),
            renderCol({ span: 6, offset: 6 }, 'col-6 col-offset-6'),
          ]}
        </Row>
        <Row>{[renderCol({ span: 12, offset: 6 }, 'col-12 col-offset-6')]}</Row>
      </section>
    ),
  }),
};

export const OrderGrid: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="col-order-grid-story">
        <Row>
          {[
            renderCol({ span: 6, order: 4 }, '1 col-order-4'),
            renderCol({ span: 6, order: 3 }, '2 col-order-3'),
            renderCol({ span: 6, order: 2 }, '3 col-order-2'),
            renderCol({ span: 6, order: 1 }, '4 col-order-1'),
          ]}
        </Row>
        <Row>
          {[
            renderCol(
              { span: 6, xs: { order: 1 }, sm: { order: 2 } },
              '1 col-order-responsive'
            ),
            renderCol(
              { span: 6, xs: { order: 2 }, sm: { order: 1 } },
              '2 col-order-responsive'
            ),
          ]}
        </Row>
      </section>
    ),
  }),
};
