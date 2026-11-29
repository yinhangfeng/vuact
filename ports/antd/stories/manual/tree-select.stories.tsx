import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { vNodeToElement } from 'vuact';
import { computed, ref } from 'vue';
import { TreeSelect, TreeSelectSHOW_PARENT } from '../../src';

const meta: Meta = {
  title: 'Manual/TreeSelect',
};

export default meta;

type Story = StoryObj;

const basicTreeData = [
  {
    value: 'parent 1',
    title: 'parent 1',
    children: [
      {
        value: 'parent 1-0',
        title: 'parent 1-0',
        children: [
          { value: 'leaf1', title: 'leaf1' },
          { value: 'leaf2', title: 'leaf2' },
          { value: 'leaf3', title: 'leaf3' },
          { value: 'leaf4', title: 'leaf4' },
          { value: 'leaf5', title: 'leaf5' },
          { value: 'leaf6', title: 'leaf6' },
        ],
      },
      {
        value: 'parent 1-1',
        title: 'parent 1-1',
        children: [
          {
            value: 'leaf11',
            title: vNodeToElement(<b style={{ color: '#08c' }}>leaf11</b>),
          },
        ],
      },
    ],
  },
];

export const Basic: Story = {
  render: () => ({
    setup: () => {
      const value = ref<string | undefined>(undefined);

      return () => (
        <section data-testid="tree-select-basic-story">
          <TreeSelect
            showSearch
            style={{ width: '100%' }}
            modelValue={value.value}
            onUpdate:modelValue={(next: string) => {
              value.value = next;
            }}
            styles={{
              popup: {
                root: { maxHeight: 400, overflow: 'auto' },
              },
            }}
            placeholder="Please select"
            allowClear
            treeDefaultExpandAll
            treeData={basicTreeData}
          />
        </section>
      );
    },
  }),
};

const checkableTreeData = [
  {
    title: 'Node1',
    value: '0-0',
    key: '0-0',
    children: [{ title: 'Child Node1', value: '0-0-0', key: '0-0-0' }],
  },
  {
    title: 'Node2',
    value: '0-1',
    key: '0-1',
    children: [
      { title: 'Child Node3', value: '0-1-0', key: '0-1-0' },
      { title: 'Child Node4', value: '0-1-1', key: '0-1-1' },
      { title: 'Child Node5', value: '0-1-2', key: '0-1-2' },
    ],
  },
];

export const Checkable: Story = {
  render: () => ({
    setup: () => {
      const value = ref(['0-0-0']);
      const summary = computed(() => `value: ${value.value.join(',')}`);

      return () => (
        <section
          data-testid="tree-select-checkable-story"
          style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
        >
          <p data-testid="tree-select-checkable-state">{summary.value}</p>
          <TreeSelect
            treeData={checkableTreeData}
            modelValue={value.value}
            onUpdate:modelValue={(next: string[]) => {
              value.value = next;
            }}
            treeCheckable
            showCheckedStrategy={TreeSelectSHOW_PARENT}
            placeholder="Please select"
            style={{ width: '100%' }}
          />
        </section>
      );
    },
  }),
};
