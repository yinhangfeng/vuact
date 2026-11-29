import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Button, Card, Flex } from '../../src';

const meta: Meta = {
  title: 'Manual/Flex',
};

export default meta;

type Story = StoryObj;

const box = (key: string, color: string) => (
  <div
    key={key}
    style={{
      width: '25%',
      height: '54px',
      backgroundColor: color,
      borderRadius: '6px',
    }}
  />
);

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="flex-manual-story">
        <p data-testid="flex-story-marker">Flex manual coverage</p>
        <Flex gap="small">
          <span>弹性项一</span>
          <span>弹性项二</span>
        </Flex>
      </section>
    ),
  }),
};

export const DirectionToggle: Story = {
  render: () => ({
    setup: () => {
      const direction = ref('horizontal');

      return () => (
        <section data-testid="flex-direction-story">
          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
            {['horizontal', 'vertical'].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => {
                  direction.value = value;
                }}
              >
                {value}
              </button>
            ))}
          </div>
          <p data-testid="flex-direction-state">{direction.value}</p>
          <Flex vertical={direction.value === 'vertical'}>
            {box('1', '#1677ffbf')}
            {box('2', '#1677ff')}
            {box('3', '#1677ffbf')}
            {box('4', '#1677ff')}
          </Flex>
        </section>
      );
    },
  }),
};

export const AlignControls: Story = {
  render: () => ({
    setup: () => {
      const justify = ref('flex-start');
      const align = ref('flex-start');

      return () => (
        <section data-testid="flex-align-story">
          <p data-testid="flex-justify-state">{justify.value}</p>
          <p data-testid="flex-align-state">{align.value}</p>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
            <button
              type="button"
              onClick={() => {
                justify.value = 'space-between';
              }}
            >
              space-between
            </button>
            <button
              type="button"
              onClick={() => {
                align.value = 'center';
              }}
            >
              center
            </button>
          </div>
          <Flex
            justify={justify.value}
            align={align.value}
            style={{
              width: '100%',
              height: '120px',
              borderRadius: '6px',
              border: '1px solid #40a9ff',
            }}
          >
            <Button type="primary">Primary</Button>
            <Button type="primary">Primary</Button>
            <Button type="primary">Primary</Button>
            <Button type="primary">Primary</Button>
          </Flex>
        </section>
      );
    },
  }),
};

export const CardCombination: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="flex-combination-story">
        <Flex justify="center">
          <Card
            hoverable
            style={{ width: '620px' }}
            styles={{ body: { padding: 0, overflow: 'hidden' } }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <img
                draggable={false}
                alt="avatar"
                src="https://zos.alipayobjects.com/rmsportal/jkjgkEfvpUPVyRjUImniVslZfWPnJuuZ.png"
                style={{ display: 'block', width: '273px' }}
              />
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-end',
                  justifyContent: 'space-between',
                  padding: '32px',
                }}
              >
                <h3>
                  “antd is an enterprise-class UI design language and React UI
                  library.”
                </h3>
                <button
                  type="button"
                  style={{
                    border: 'none',
                    borderRadius: '6px',
                    background: '#1677ff',
                    color: '#fff',
                    padding: '4px 15px',
                    cursor: 'pointer',
                  }}
                >
                  Get Started
                </button>
              </div>
            </div>
          </Card>
        </Flex>
      </section>
    ),
  }),
};
