// @ts-nocheck
// 数据展示组合：Table + Tag + Badge + Pagination + Dropdown + Button
// 覆盖 task 3.2 — 表格行级 Tag/Badge + 分页 + 行操作 Dropdown。
import { createElement, Fragment } from 'react';
import {
  Badge as ReactBadge,
  Button as ReactButton,
  Dropdown as ReactDropdown,
  Tag as ReactTag,
} from 'antd';
import { h, ref } from 'vue';
import { Table } from '../../../src';

const meta = {
  title: 'Manual/Compositions/DataTableStatus',
};

export default meta;

const dataSource = [
  { key: '1', name: '回归测试', status: 'processing', count: 12 },
  { key: '2', name: '上线发布', status: 'success', count: 5 },
  { key: '3', name: '线上故障', status: 'error', count: 0 },
];

const statusColor = {
  processing: 'processing',
  success: 'success',
  error: 'error',
};

export const Basic = {
  render: () => ({
    setup: () => {
      const lastAction = ref('');

      const columns = [
        { title: '名称', dataIndex: 'name', key: 'name' },
        {
          title: '状态',
          dataIndex: 'status',
          key: 'status',
          render: (status) =>
            createElement(
              ReactTag,
              { color: statusColor[status] },
              status.toUpperCase()
            ),
        },
        {
          title: '消息数',
          dataIndex: 'count',
          key: 'count',
          render: (count) =>
            createElement(ReactBadge, { count, showZero: true }),
        },
        {
          title: '操作',
          key: 'action',
          render: (_, record) =>
            createElement(
              ReactDropdown,
              {
                menu: {
                  items: [
                    { key: 'view', label: 'View' },
                    { key: 'archive', label: 'Archive' },
                  ],
                  onClick: ({ key }) => {
                    lastAction.value = `${record.name}:${key}`;
                  },
                },
              },
              createElement(ReactButton, { size: 'small' }, 'Actions')
            ),
        },
      ];

      return () =>
        h('section', { 'data-testid': 'data-table-status-composition' }, [
          h(
            'p',
            { 'data-testid': 'data-table-status-action' },
            `lastAction: ${lastAction.value}`
          ),
          h(Table, {
            columns,
            dataSource,
            pagination: { pageSize: 5 },
            rowKey: 'key',
          }),
        ]);
    },
  }),
};
