// @ts-nocheck
import { createElement } from 'react';
import { TreeSelect as ReactTreeSelect } from 'antd';
import { h, ref, computed } from 'vue';
import { TreeSelect } from '../../src';

const meta = {
  title: 'Manual/TreeSelect',
};

export default meta;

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
            title: createElement('b', { style: { color: '#08c' } }, 'leaf11'),
          },
        ],
      },
    ],
  },
];

export const Basic = {
  render: () => ({
    setup: () => {
      const value = ref(undefined);

      return () =>
        h('section', { 'data-testid': 'tree-select-basic-story' }, [
          h(TreeSelect, {
            showSearch: true,
            style: { width: '100%' },
            modelValue: value.value,
            'onUpdate:modelValue': (next) => {
              value.value = next;
            },
            styles: {
              popup: {
                root: { maxHeight: 400, overflow: 'auto' },
              },
            },
            placeholder: 'Please select',
            allowClear: true,
            treeDefaultExpandAll: true,
            treeData: basicTreeData,
          }),
        ]);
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

export const Checkable = {
  render: () => ({
    setup: () => {
      const value = ref(['0-0-0']);
      const summary = computed(() => `value: ${value.value.join(',')}`);

      return () =>
        h(
          'section',
          {
            'data-testid': 'tree-select-checkable-story',
            style: { display: 'flex', flexDirection: 'column', gap: '12px' },
          },
          [
            h(
              'p',
              { 'data-testid': 'tree-select-checkable-state' },
              summary.value
            ),
            h(TreeSelect, {
              treeData: checkableTreeData,
              modelValue: value.value,
              'onUpdate:modelValue': (next) => {
                value.value = next;
              },
              treeCheckable: true,
              showCheckedStrategy: ReactTreeSelect.SHOW_PARENT,
              placeholder: 'Please select',
              style: { width: '100%' },
            }),
          ]
        );
    },
  }),
};
