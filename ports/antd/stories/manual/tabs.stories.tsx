import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { vNodeToElement } from 'vuact';
import { ref } from 'vue';
import { Tabs } from '../../src';

// 用内联 SVG 圆点替代 @ant-design/icons，避免引入 port 未声明的依赖。
const dotIcon = (color: string) =>
  vNodeToElement(
    <span class="anticon" role="img" aria-label="dot" style={{ color }}>
      <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor">
        <circle cx={12} cy={12} r={6} />
      </svg>
    </span>
  );

const meta: Meta = {
  title: 'Manual/Tabs',
};

export default meta;

type Story = StoryObj;

const basicItems = [
  { key: '1', label: 'Tab 1', children: 'Content of Tab Pane 1' },
  { key: '2', label: 'Tab 2', children: 'Content of Tab Pane 2' },
  { key: '3', label: 'Tab 3', children: 'Content of Tab Pane 3' },
];

export const Basic: Story = {
  render: () => ({
    setup: () => {
      const active = ref('1');

      return () => (
        <section
          data-testid="tabs-basic-story"
          style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
        >
          <p data-testid="tabs-active-key">active: {active.value}</p>
          <Tabs
            activeKey={active.value}
            onUpdate:activeKey={(key: string) => {
              active.value = key;
            }}
            items={basicItems}
          />
        </section>
      );
    },
  }),
};

const disabledItems = [
  { key: '1', label: 'Tab 1', children: 'Tab 1' },
  { key: '2', label: 'Tab 2', children: 'Tab 2', disabled: true },
  { key: '3', label: 'Tab 3', children: 'Tab 3' },
];

export const Disabled: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="tabs-disabled-story">
        <Tabs defaultActiveKey="1" items={disabledItems} />
      </section>
    ),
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

export const SizeAndType: Story = {
  render: () => ({
    setup: () => () => (
      <section
        data-testid="tabs-size-type-story"
        style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}
      >
        <Tabs defaultActiveKey="1" size="small" items={sizeItems} />
        <Tabs defaultActiveKey="1" size="small" type="card" items={sizeItems} />
      </section>
    ),
  }),
};
