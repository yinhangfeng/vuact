import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { h, ref } from 'vue';
import { Divider, Table } from '../../src';

const meta = {
  title: 'Manual/Table',
} satisfies Meta;

export default meta;

type Story = StoryObj;

const basicColumns = [
  { title: '名称', dataIndex: 'name', key: 'name' },
  { title: '状态', dataIndex: 'status', key: 'status' },
];

const peopleColumns = [
  {
    title: 'Name',
    dataIndex: 'name',
    key: 'name',
    render: (text: string) => text,
  },
  { title: 'Age', dataIndex: 'age', key: 'age' },
  { title: 'Address', dataIndex: 'address', key: 'address' },
  {
    title: 'Tags',
    dataIndex: 'tags',
    key: 'tags',
    render: (_: unknown, record: { tags: string[] }) =>
      record.tags.map((tag) => tag.toUpperCase()).join(' '),
  },
  {
    title: 'Action',
    key: 'action',
    render: (_: unknown, record: { name: string }) =>
      `Invite ${record.name} Delete`,
  },
];

const peopleData = [
  {
    key: '1',
    name: 'John Brown',
    age: 32,
    address: 'New York No. 1 Lake Park',
    tags: ['nice', 'developer'],
  },
  {
    key: '2',
    name: 'Jim Green',
    age: 42,
    address: 'London No. 1 Lake Park',
    tags: ['kawaii'],
  },
  {
    key: '3',
    name: 'Joe Black',
    age: 32,
    address: 'Sydney No. 1 Lake Park',
    tags: ['cool', 'teacher'],
  },
];

const selectionColumns = [
  {
    title: 'Name',
    dataIndex: 'name',
    render: (text: string) => text,
  },
  { title: 'Age', dataIndex: 'age' },
  { title: 'Address', dataIndex: 'address' },
];

const selectionData = [
  {
    key: '1',
    name: 'John Brown',
    age: 32,
    address: 'New York No. 1 Lake Park',
  },
  { key: '2', name: 'Jim Green', age: 42, address: 'London No. 1 Lake Park' },
  { key: '3', name: 'Joe Black', age: 32, address: 'Sydney No. 1 Lake Park' },
  {
    key: '4',
    name: 'Disabled User',
    age: 99,
    address: 'Sydney No. 1 Lake Park',
  },
];

export const Basic: Story = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'table-manual-story' }, [
        h(
          'p',
          { 'data-testid': 'table-story-marker' },
          'Table manual coverage'
        ),
        h(Table, {
          columns: basicColumns,
          dataSource: [{ key: '1', name: '任务 A', status: '进行中' }],
          pagination: false,
        }),
      ]),
  }),
};

export const TagsAndActions: Story = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'table-tags-story' }, [
        h('h3', 'Table basic demo with tags and actions'),
        h(Table, {
          columns: peopleColumns,
          dataSource: peopleData,
          pagination: false,
        }),
      ]),
  }),
};

export const RowSelection: Story = {
  render: () => ({
    setup: () => {
      const selectionType = ref('checkbox');
      const setSelectionType = (event: { target?: { value?: string } }) => {
        selectionType.value = event.target?.value ?? 'checkbox';
      };

      return () =>
        h('section', { 'data-testid': 'table-selection-story' }, [
          h('fieldset', { 'aria-label': 'Selection type' }, [
            ...['checkbox', 'radio'].map((type) =>
              h('label', { style: { marginRight: '12px' } }, [
                h('input', {
                  type: 'radio',
                  name: 'selection-type',
                  value: type,
                  checked: selectionType.value === type,
                  onChange: setSelectionType,
                }),
                type === 'checkbox' ? 'Checkbox' : 'radio',
              ])
            ),
          ]),
          h(Divider),
          h(Table, {
            rowSelection: {
              type: selectionType.value,
              getCheckboxProps: (record: { name: string }) => ({
                disabled: record.name === 'Disabled User',
                name: record.name,
              }),
            },
            columns: selectionColumns,
            dataSource: selectionData,
            pagination: false,
          }),
        ]);
    },
  }),
};
