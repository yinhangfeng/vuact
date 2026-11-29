import type { Meta, StoryObj } from '@storybook/vue3-vite';
import type { MenuProps } from 'antd';
import { ref } from 'vue';
import { Menu } from '../../src';

const meta: Meta = {
  title: 'Manual/Menu',
};

export default meta;

type Story = StoryObj;

const horizontalItems: MenuProps['items'] = [
  {
    label: 'Navigation One',
    key: 'mail',
  },
  {
    label: 'Navigation Two',
    key: 'app',
    disabled: true,
  },
  {
    label: 'Navigation Three - Submenu',
    key: 'SubMenu',
    children: [
      {
        type: 'group',
        label: 'Item 1',
        children: [
          { label: 'Option 1', key: 'setting:1' },
          { label: 'Option 2', key: 'setting:2' },
        ],
      },
      {
        type: 'group',
        label: 'Item 2',
        children: [
          { label: 'Option 3', key: 'setting:3' },
          { label: 'Option 4', key: 'setting:4' },
        ],
      },
    ],
  },
  {
    key: 'alipay',
    label: 'Navigation Four - Link',
  },
];

const inlineItems: MenuProps['items'] = [
  {
    key: 'sub1',
    label: 'Navigation One',
    children: [
      {
        key: 'g1',
        label: 'Item 1',
        type: 'group',
        children: [
          { key: '1', label: 'Option 1' },
          { key: '2', label: 'Option 2' },
        ],
      },
      {
        key: 'g2',
        label: 'Item 2',
        type: 'group',
        children: [
          { key: '3', label: 'Option 3' },
          { key: '4', label: 'Option 4' },
        ],
      },
    ],
  },
  {
    key: 'sub2',
    label: 'Navigation Two',
    children: [
      { key: '5', label: 'Option 5' },
      { key: '6', label: 'Option 6' },
      {
        key: 'sub3',
        label: 'Submenu',
        children: [
          { key: '7', label: 'Option 7' },
          { key: '8', label: 'Option 8' },
        ],
      },
    ],
  },
  {
    type: 'divider',
  },
  {
    key: 'sub4',
    label: 'Navigation Three',
    children: [
      { key: '9', label: 'Option 9' },
      { key: '10', label: 'Option 10' },
      { key: '11', label: 'Option 11' },
      { key: '12', label: 'Option 12' },
    ],
  },
];

const collapsedItems: MenuProps['items'] = [
  { key: '1', label: 'Option 1' },
  { key: '2', label: 'Option 2' },
  { key: '3', label: 'Option 3' },
  {
    key: 'sub1',
    label: 'Navigation One',
    children: [
      { key: '5', label: 'Option 5' },
      { key: '6', label: 'Option 6' },
      { key: '7', label: 'Option 7' },
      { key: '8', label: 'Option 8' },
    ],
  },
  {
    key: 'sub2',
    label: 'Navigation Two',
    children: [
      { key: '9', label: 'Option 9' },
      { key: '10', label: 'Option 10' },
      {
        key: 'sub3',
        label: 'Submenu',
        children: [
          { key: '11', label: 'Option 11' },
          { key: '12', label: 'Option 12' },
        ],
      },
    ],
  },
];

export const Basic: Story = {
  render: () => ({
    setup: () => {
      const current = ref('mail');

      return () => (
        <section data-testid="menu-basic-story">
          <p data-testid="menu-selected-state">Selected: {current.value}</p>
          <Menu
            mode="horizontal"
            selectedKeys={[current.value]}
            items={horizontalItems}
            onClick={(event: { key: string }) => {
              current.value = event.key;
            }}
          />
        </section>
      );
    },
  }),
};

export const InlineGroups: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="menu-inline-story">
        <Menu
          style={{ width: '256px' }}
          defaultSelectedKeys={['1']}
          defaultOpenKeys={['sub1', 'sub4']}
          mode="inline"
          items={inlineItems}
        />
      </section>
    ),
  }),
};

export const ModeThemeCollapsed: Story = {
  render: () => ({
    setup: () => {
      const mode = ref<'inline' | 'vertical'>('inline');
      const theme = ref<'light' | 'dark'>('light');
      const collapsed = ref(false);

      return () => (
        <section data-testid="menu-mode-theme-story">
          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
            <button
              type="button"
              onClick={() => {
                mode.value = mode.value === 'inline' ? 'vertical' : 'inline';
              }}
            >
              Change Mode
            </button>
            <button
              type="button"
              onClick={() => {
                theme.value = theme.value === 'light' ? 'dark' : 'light';
              }}
            >
              Change Theme
            </button>
            <button
              type="button"
              onClick={() => {
                collapsed.value = !collapsed.value;
              }}
            >
              Toggle Collapsed
            </button>
          </div>
          <p data-testid="menu-mode-state">Mode: {mode.value}</p>
          <p data-testid="menu-theme-state">Theme: {theme.value}</p>
          <p data-testid="menu-collapsed-state">
            {collapsed.value ? 'collapsed' : 'expanded'}
          </p>
          <Menu
            style={{ width: '256px' }}
            defaultSelectedKeys={['1']}
            defaultOpenKeys={['sub1']}
            mode={mode.value}
            theme={theme.value}
            inlineCollapsed={collapsed.value}
            items={collapsedItems}
          />
        </section>
      );
    },
  }),
};
