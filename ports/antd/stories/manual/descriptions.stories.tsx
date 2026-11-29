// @ts-nocheck
import { h, ref } from 'vue';
import { Button, Descriptions } from '../../src';

const meta = {
  title: 'Manual/Descriptions',
};

export default meta;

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

const filledItems = [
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

export const Basic = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'descriptions-manual-story' }, [
        h(
          'p',
          { 'data-testid': 'descriptions-story-marker' },
          'Descriptions manual coverage'
        ),
        h(Descriptions, {
          title: '用户信息',
          items: [
            { key: 'name', label: '姓名', children: '张三' },
            { key: 'role', label: '角色', children: '管理员' },
          ],
        }),
      ]),
  }),
};

export const UserInfo = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'descriptions-user-info-story' }, [
        h(Descriptions, {
          title: 'User Info',
          items: userItems,
        }),
      ]),
  }),
};

export const SizeVariants = {
  render: () => ({
    setup: () => {
      const size = ref('large');

      return () =>
        h('section', { 'data-testid': 'descriptions-size-story' }, [
          h(
            'div',
            { style: { display: 'flex', gap: '8px', marginBottom: '12px' } },
            ['large', 'medium', 'small'].map((value) =>
              h(
                'button',
                {
                  key: value,
                  type: 'button',
                  onClick: () => {
                    size.value = value;
                  },
                },
                value
              )
            )
          ),
          h(
            'p',
            { 'data-testid': 'descriptions-size-state' },
            `size: ${size.value}`
          ),
          h(Descriptions, {
            bordered: true,
            title: 'Custom Size',
            size: size.value,
            extra: h(Button, { type: 'primary', children: 'Edit' }),
            items: borderedItems,
          }),
          h(Descriptions, {
            title: 'Custom Size',
            size: size.value,
            extra: h(Button, { type: 'primary', children: 'Edit' }),
            items: borderedItems.slice(0, 4),
          }),
        ]);
    },
  }),
};

export const BorderedOrderInfo = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'descriptions-bordered-story' }, [
        h(Descriptions, {
          title: 'User Info',
          bordered: true,
          items: borderedItems,
        }),
      ]),
  }),
};

export const FilledRows = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'descriptions-filled-story' }, [
        h(Descriptions, {
          bordered: true,
          title: 'User Info',
          items: filledItems,
        }),
      ]),
  }),
};
