import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { vNodeToElement } from 'vuact';
import { ref } from 'vue';
import { Divider, Table } from '../../src';

const meta: Meta = {
  title: 'Manual/Table',
};

export default meta;

type Story = StoryObj;

interface PersonRecord {
  key: string;
  name: string;
  age: number;
  address: string;
  tags: string[];
}

interface SelectionRecord {
  key: string;
  name: string;
  age: number;
  address: string;
}

const basicColumns = [
  { title: '名称', dataIndex: 'name', key: 'name' },
  { title: '状态', dataIndex: 'status', key: 'status' },
];

const peopleColumns = [
  {
    title: 'Name',
    dataIndex: 'name',
    key: 'name',
    render: (text: unknown) => String(text),
  },
  { title: 'Age', dataIndex: 'age', key: 'age' },
  { title: 'Address', dataIndex: 'address', key: 'address' },
  {
    title: 'Tags',
    dataIndex: 'tags',
    key: 'tags',
    render: (_: unknown, record: unknown) =>
      (record as PersonRecord).tags.map((tag) => tag.toUpperCase()).join(' '),
  },
  {
    title: 'Action',
    key: 'action',
    render: (_: unknown, record: unknown) =>
      `Invite ${(record as PersonRecord).name} Delete`,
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
    render: (text: unknown) => String(text),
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
    setup: () => () => (
      <section data-testid="table-manual-story">
        <p data-testid="table-story-marker">Table manual coverage</p>
        <Table
          columns={basicColumns}
          dataSource={[{ key: '1', name: '任务 A', status: '进行中' }]}
          pagination={false}
        />
      </section>
    ),
  }),
};

export const TagsAndActions: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="table-tags-story">
        <h3>Table basic demo with tags and actions</h3>
        <Table
          columns={peopleColumns}
          dataSource={peopleData}
          pagination={false}
        />
      </section>
    ),
  }),
};

export const RowSelection: Story = {
  render: () => ({
    setup: () => {
      const selectionType = ref<'checkbox' | 'radio'>('checkbox');
      const setSelectionType = (event: Event) => {
        const target = event.target as HTMLInputElement | null;
        selectionType.value = target?.value === 'radio' ? 'radio' : 'checkbox';
      };

      return () => (
        <section data-testid="table-selection-story">
          <fieldset aria-label="Selection type">
            {(['checkbox', 'radio'] as const).map((type) => (
              <label style={{ marginRight: '12px' }}>
                <input
                  type="radio"
                  name="selection-type"
                  value={type}
                  checked={selectionType.value === type}
                  onChange={setSelectionType}
                />
                {type === 'checkbox' ? 'Checkbox' : 'radio'}
              </label>
            ))}
          </fieldset>
          <Divider />
          <Table
            rowSelection={{
              type: selectionType.value,
              getCheckboxProps: (record: unknown) => ({
                disabled: (record as SelectionRecord).name === 'Disabled User',
                name: (record as SelectionRecord).name,
              }),
            }}
            columns={selectionColumns}
            dataSource={selectionData}
            pagination={false}
          />
        </section>
      );
    },
  }),
};

// ExpandAll 复刻 upstream demo/expand-all.tsx
export const ExpandAll: Story = {
  render: () => {
    const columns = [
      { title: 'Name', dataIndex: 'name', key: 'name' },
      { title: 'Age', dataIndex: 'age', key: 'age' },
      { title: 'Address', dataIndex: 'address', key: 'address' },
    ];
    const data = [
      {
        key: 1,
        name: 'John Brown',
        age: 32,
        address: 'New York No. 1 Lake Park',
        description:
          'My name is John Brown, I am 32 years old, living in New York.',
      },
      {
        key: 2,
        name: 'Jim Green',
        age: 42,
        address: 'London No. 1 Lake Park',
        description:
          'My name is Jim Green, I am 42 years old, living in London.',
      },
      {
        key: 3,
        name: 'Not Expandable',
        age: 29,
        address: 'Jiangsu No. 1 Lake Park',
        description: 'This row is not expandable.',
      },
      {
        key: 4,
        name: 'Joe Black',
        age: 32,
        address: 'Sydney No. 1 Lake Park',
        description:
          'My name is Joe Black, I am 32 years old, living in Sydney.',
      },
    ];
    return {
      setup: () => () => (
        <section data-testid="table-expand-all-story">
          <Table
            columns={columns}
            dataSource={data}
            expandable={{
              expandedRowRender: (record: any) =>
                vNodeToElement(
                  <p style={{ margin: 0 }}>{record.description}</p>
                ),
              rowExpandable: (record: any) => record.name !== 'Not Expandable',
              showExpandAll: true,
            }}
          />
        </section>
      ),
    };
  },
};
