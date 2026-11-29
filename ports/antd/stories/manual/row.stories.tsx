import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Col, Divider, Row } from '../../src';

const meta: Meta = {
  title: 'Manual/Row',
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

const demoBox = (text: string, height = 32) => (
  <p
    style={{
      ...boxStyle,
      minHeight: `${height}px`,
      lineHeight: `${height}px`,
    }}
  >
    {text}
  </p>
);

const renderCol = (
  props: Record<string, unknown>,
  text: string,
  height = 32
) => <Col {...props}>{demoBox(text, height)}</Col>;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="row-basic-story">
        <Row>{renderCol({ span: 24 }, 'col-24')}</Row>
        <Row>
          {renderCol({ span: 12 }, 'col-12')}
          {renderCol({ span: 12 }, 'col-12')}
        </Row>
        <Row>
          {renderCol({ span: 8 }, 'col-8')}
          {renderCol({ span: 8 }, 'col-8')}
          {renderCol({ span: 8 }, 'col-8')}
        </Row>
        <Row>
          {renderCol({ span: 6 }, 'col-6')}
          {renderCol({ span: 6 }, 'col-6')}
          {renderCol({ span: 6 }, 'col-6')}
          {renderCol({ span: 6 }, 'col-6')}
        </Row>
      </section>
    ),
  }),
};

export const Alignments: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="row-alignments-story">
        <Divider titlePlacement="start">Align Top</Divider>
        <Row justify="center" align="top">
          {renderCol({ span: 4 }, 'col-4', 100)}
          {renderCol({ span: 4 }, 'col-4', 50)}
          {renderCol({ span: 4 }, 'col-4', 120)}
          {renderCol({ span: 4 }, 'col-4', 80)}
        </Row>
        <Divider titlePlacement="start">Align Middle</Divider>
        <Row justify="space-around" align="middle">
          {renderCol({ span: 4 }, 'col-4', 100)}
          {renderCol({ span: 4 }, 'col-4', 50)}
          {renderCol({ span: 4 }, 'col-4', 120)}
          {renderCol({ span: 4 }, 'col-4', 80)}
        </Row>
        <Divider titlePlacement="start">Align Bottom</Divider>
        <Row justify="space-between" align="bottom">
          {renderCol({ span: 4 }, 'col-4', 100)}
          {renderCol({ span: 4 }, 'col-4', 50)}
          {renderCol({ span: 4 }, 'col-4', 120)}
          {renderCol({ span: 4 }, 'col-4', 80)}
        </Row>
      </section>
    ),
  }),
};

export const OrderedColumns: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="row-ordered-story">
        <Divider titlePlacement="start">Normal</Divider>
        <Row>
          {renderCol({ span: 6, order: 4 }, '1 col-order-4')}
          {renderCol({ span: 6, order: 3 }, '2 col-order-3')}
          {renderCol({ span: 6, order: 2 }, '3 col-order-2')}
          {renderCol({ span: 6, order: 1 }, '4 col-order-1')}
        </Row>
        <Divider titlePlacement="start">Responsive</Divider>
        <Row>
          {renderCol(
            {
              span: 6,
              xs: { order: 1 },
              sm: { order: 2 },
              md: { order: 3 },
              lg: { order: 4 },
            },
            '1 col-order-responsive'
          )}
          {renderCol(
            {
              span: 6,
              xs: { order: 2 },
              sm: { order: 1 },
              md: { order: 4 },
              lg: { order: 3 },
            },
            '2 col-order-responsive'
          )}
          {renderCol(
            {
              span: 6,
              xs: { order: 3 },
              sm: { order: 4 },
              md: { order: 2 },
              lg: { order: 1 },
            },
            '3 col-order-responsive'
          )}
          {renderCol(
            {
              span: 6,
              xs: { order: 4 },
              sm: { order: 3 },
              md: { order: 1 },
              lg: { order: 2 },
            },
            '4 col-order-responsive'
          )}
        </Row>
      </section>
    ),
  }),
};
