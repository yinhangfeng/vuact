// @ts-nocheck
import { createElement } from 'react';
import { h, ref, computed } from 'vue';
import { Tree } from '../../src';

const meta = {
  title: 'Manual/Tree',
};

export default meta;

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
            title: createElement(
              'span',
              { style: { color: '#1677ff' } },
              'sss'
            ),
            key: '0-0-1-0',
          },
        ],
      },
    ],
  },
];

export const Basic = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'tree-basic-story' }, [
        h(Tree, {
          checkable: true,
          defaultExpandedKeys: ['0-0-0', '0-0-1'],
          defaultSelectedKeys: ['0-0-1'],
          defaultCheckedKeys: ['0-0-0', '0-0-1'],
          treeData,
        }),
      ]),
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

export const Controlled = {
  render: () => ({
    setup: () => {
      const expandedKeys = ref(['0-0-0', '0-0-1']);
      const checkedKeys = ref(['0-0-0']);
      const selectedKeys = ref([]);
      const autoExpandParent = ref(true);

      const summary = computed(
        () =>
          `expandedKeys: ${expandedKeys.value.join(',')} | checkedKeys: ${checkedKeys.value.join(',')} | selectedKeys: ${selectedKeys.value.join(',')}`
      );

      return () =>
        h(
          'section',
          {
            'data-testid': 'tree-controlled-story',
            style: { display: 'flex', flexDirection: 'column', gap: '12px' },
          },
          [
            h('p', { 'data-testid': 'tree-controlled-state' }, summary.value),
            h(Tree, {
              checkable: true,
              treeData: controlledData,
              expandedKeys: expandedKeys.value,
              autoExpandParent: autoExpandParent.value,
              checkedKeys: checkedKeys.value,
              selectedKeys: selectedKeys.value,
              onExpand: (next) => {
                expandedKeys.value = next;
                autoExpandParent.value = false;
              },
              onCheck: (next) => {
                checkedKeys.value = Array.isArray(next) ? next : next.checked;
              },
              onSelect: (next) => {
                selectedKeys.value = next;
              },
            }),
          ]
        );
    },
  }),
};
