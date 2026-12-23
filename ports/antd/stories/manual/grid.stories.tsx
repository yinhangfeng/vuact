import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Col, Row } from '../../src';

const meta: Meta = {
  title: 'Manual/Grid',
};

export default meta;

type Story = StoryObj;

const blockStyle = {
  background: '#1677ff',
  color: '#fff',
  textAlign: 'center',
  padding: '8px 0',
} as const;

// Basic 复刻 upstream demo/basic.tsx
export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="grid-manual-story">
        <Row>
          <Col span={24}>
            <div style={blockStyle}>col</div>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <div style={blockStyle}>col-12</div>
          </Col>
          <Col span={12}>
            <div style={blockStyle}>col-12</div>
          </Col>
        </Row>
        <Row>
          <Col span={8}>
            <div style={blockStyle}>col-8</div>
          </Col>
          <Col span={8}>
            <div style={blockStyle}>col-8</div>
          </Col>
          <Col span={8}>
            <div style={blockStyle}>col-8</div>
          </Col>
        </Row>
        <Row>
          <Col span={6}>
            <div style={blockStyle}>col-6</div>
          </Col>
          <Col span={6}>
            <div style={blockStyle}>col-6</div>
          </Col>
          <Col span={6}>
            <div style={blockStyle}>col-6</div>
          </Col>
          <Col span={6}>
            <div style={blockStyle}>col-6</div>
          </Col>
        </Row>
      </section>
    ),
  }),
};

// Gutter 复刻 upstream demo/gutter.tsx
export const Gutter: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="grid-gutter-story">
        <Row gutter={[16, 16]}>
          <Col span={6}>
            <div style={blockStyle}>col-6</div>
          </Col>
          <Col span={6}>
            <div style={blockStyle}>col-6</div>
          </Col>
          <Col span={6}>
            <div style={blockStyle}>col-6</div>
          </Col>
          <Col span={6}>
            <div style={blockStyle}>col-6</div>
          </Col>
        </Row>
      </section>
    ),
  }),
};
