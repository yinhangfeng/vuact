import type { Meta, StoryObj } from '@storybook/vue3-vite';
import type { DescriptionsProps } from 'antd';
import { ref } from 'vue';
import { Button, Descriptions } from '../../src';

const meta: Meta = {
  title: 'Manual/Descriptions',
};

export default meta;

type Story = StoryObj;

const userItems = [
  {
    key: '1',
    label: 'UserName',
    children: 'Zhou Maomao',
  },
  {
    key: '2',
    label: 'Telephone',
    children: '1810000000',
  },
  {
    key: '3',
    label: 'Live',
    children: 'Hangzhou, Zhejiang',
  },
  {
    key: '4',
    label: 'Remark',
    children: 'empty',
  },
  {
    key: '5',
    label: 'Address',
    children: 'No. 18, Wantang Road, Xihu District, Hangzhou, Zhejiang, China',
  },
];

const borderedItems = [
  {
    key: '1',
    label: 'Product',
    children: 'Cloud Database',
  },
  {
    key: '2',
    label: 'Billing Mode',
    children: 'Prepaid',
  },
  {
    key: '3',
    label: 'Automatic Renewal',
    children: 'YES',
  },
  {
    key: '4',
    label: 'Order time',
    children: '2018-04-24 18:00:00',
  },
  {
    key: '5',
    label: 'Usage Time',
    children: '2019-04-24 18:00:00',
    span: 2,
  },
  {
    key: '6',
    label: 'Status',
    children: 'Running',
    span: 3,
  },
];

const filledItems: NonNullable<DescriptionsProps['items']> = [
  {
    label: 'UserName',
    children: 'Zhou Maomao',
  },
  {
    label: 'Live',
    span: 'filled',
    children: 'Hangzhou, Zhejiang',
  },
  {
    label: 'Remark',
    span: 'filled',
    children: 'empty',
  },
  {
    label: 'Address',
    span: 1,
    children: 'No. 18, Wantang Road, Xihu District, Hangzhou, Zhejiang, China',
  },
];

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="descriptions-manual-story">
        <p data-testid="descriptions-story-marker">
          Descriptions manual coverage
        </p>
        <Descriptions
          title="用户信息"
          items={[
            { key: 'name', label: '姓名', children: '张三' },
            { key: 'role', label: '角色', children: '管理员' },
          ]}
        />
      </section>
    ),
  }),
};

export const UserInfo: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="descriptions-user-info-story">
        <Descriptions title="User Info" items={userItems} />
      </section>
    ),
  }),
};

export const SizeVariants: Story = {
  render: () => ({
    setup: () => {
      const size = ref<'small' | 'middle' | 'large'>('large');

      return () => (
        <section data-testid="descriptions-size-story">
          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
            {(['large', 'middle', 'small'] as const).map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => {
                  size.value = value;
                }}
              >
                {value}
              </button>
            ))}
          </div>
          <p data-testid="descriptions-size-state">size: {size.value}</p>
          <Descriptions
            bordered
            title="Custom Size"
            size={size.value}
            items={borderedItems}
          />
          <Descriptions
            title="Custom Size"
            size={size.value}
            items={borderedItems.slice(0, 4)}
          />
          <Button type="primary">Edit</Button>
        </section>
      );
    },
  }),
};

export const BorderedOrderInfo: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="descriptions-bordered-story">
        <Descriptions title="User Info" bordered items={borderedItems} />
      </section>
    ),
  }),
};

export const FilledRows: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="descriptions-filled-story">
        <Descriptions bordered title="User Info" items={filledItems} />
      </section>
    ),
  }),
};
