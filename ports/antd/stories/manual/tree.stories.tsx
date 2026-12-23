import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { vNodeToElement } from 'vuact';
import { computed, ref } from 'vue';
import { Tree } from '../../src';

const meta: Meta = {
  title: 'Manual/Tree',
};

export default meta;

type Story = StoryObj;
type Key = string | number;

const treeData = [
  {
    title: 'parent 1',
    key: '0-0',
    children: [
      {
        title: 'parent 1-0',
        key: '0-0-0',
        disabled: true,
        children: [
          { title: 'leaf', key: '0-0-0-0', disableCheckbox: true },
          { title: 'leaf', key: '0-0-0-1' },
        ],
      },
      {
        title: 'parent 1-1',
        key: '0-0-1',
        children: [
          {
            title: vNodeToElement(
              <span style={{ color: '#1677ff' }}>sss</span>
            ),
            key: '0-0-1-0',
          },
        ],
      },
    ],
  },
];

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="tree-basic-story">
        <Tree
          checkable
          defaultExpandedKeys={['0-0-0', '0-0-1']}
          defaultSelectedKeys={['0-0-1']}
          defaultCheckedKeys={['0-0-0', '0-0-1']}
          treeData={treeData}
        />
      </section>
    ),
  }),
};

const controlledData = [
  {
    title: '0-0',
    key: '0-0',
    children: [
      {
        title: '0-0-0',
        key: '0-0-0',
        children: [
          { title: '0-0-0-0', key: '0-0-0-0' },
          { title: '0-0-0-1', key: '0-0-0-1' },
          { title: '0-0-0-2', key: '0-0-0-2' },
        ],
      },
      {
        title: '0-0-1',
        key: '0-0-1',
        children: [
          { title: '0-0-1-0', key: '0-0-1-0' },
          { title: '0-0-1-1', key: '0-0-1-1' },
          { title: '0-0-1-2', key: '0-0-1-2' },
        ],
      },
      { title: '0-0-2', key: '0-0-2' },
    ],
  },
  {
    title: '0-1',
    key: '0-1',
    children: [
      { title: '0-1-0-0', key: '0-1-0-0' },
      { title: '0-1-0-1', key: '0-1-0-1' },
      { title: '0-1-0-2', key: '0-1-0-2' },
    ],
  },
  { title: '0-2', key: '0-2' },
];

export const Controlled: Story = {
  render: () => ({
    setup: () => {
      const expandedKeys = ref(['0-0-0', '0-0-1']);
      const checkedKeys = ref(['0-0-0']);
      const selectedKeys = ref<string[]>([]);
      const autoExpandParent = ref(true);

      const summary = computed(
        () =>
          `expandedKeys: ${expandedKeys.value.join(',')} | checkedKeys: ${checkedKeys.value.join(',')} | selectedKeys: ${selectedKeys.value.join(',')}`
      );

      return () => (
        <section
          data-testid="tree-controlled-story"
          style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
        >
          <p data-testid="tree-controlled-state">{summary.value}</p>
          <Tree
            checkable
            treeData={controlledData}
            expandedKeys={expandedKeys.value}
            autoExpandParent={autoExpandParent.value}
            checkedKeys={checkedKeys.value}
            selectedKeys={selectedKeys.value}
            onExpand={(next: any) => {
              expandedKeys.value = (Array.isArray(next) ? next : []).map(
                String
              );
              autoExpandParent.value = false;
            }}
            onCheck={(next: any) => {
              checkedKeys.value = (
                Array.isArray(next) ? next : next.checked
              ).map(String);
            }}
            onSelect={(next: any) => {
              selectedKeys.value = next.map(String);
            }}
          />
        </section>
      );
    },
  }),
};
