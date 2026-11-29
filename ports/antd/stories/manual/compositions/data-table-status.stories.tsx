// 数据展示组合：Table + Tag + Badge + Pagination + 行操作菜单
// 覆盖 task 3.2 — 表格行级 Tag/Badge + 分页 + 行操作。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Badge, Table, Tag } from '../../../src';

const meta: Meta = {
  title: 'Manual/Compositions/DataTableStatus',
};

export default meta;

type Story = StoryObj;

const dataSource = [
  { key: '1', name: '回归测试', status: 'processing', count: 12 },
  { key: '2', name: '上线发布', status: 'success', count: 5 },
  { key: '3', name: '线上故障', status: 'error', count: 0 },
] as const;

const statusColor = {
  processing: 'processing',
  success: 'success',
  error: 'error',
} as const;

export const Basic: Story = {
  render: () => ({
    setup: () => {
      const lastAction = ref('');
      const openRow = ref('');

      const columns = [
        { title: '名称', dataIndex: 'name', key: 'name' },
        { title: '状态', dataIndex: 'status', key: 'status' },
        { title: '消息数', dataIndex: 'count', key: 'count' },
        { title: '操作', key: 'action', dataIndex: 'name' },
      ];

      return () => (
        <section data-testid="data-table-status-composition">
          <p data-testid="data-table-status-action">
            lastAction: {lastAction.value}
          </p>
          <Table
            columns={columns}
            dataSource={dataSource}
            pagination={{ pageSize: 5 }}
            rowKey="key"
          />
          <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
            {dataSource.map((record) => (
              <Tag color={statusColor[record.status]} key={record.key}>
                {record.status.toUpperCase()}
              </Tag>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '16px', marginTop: '12px' }}>
            {dataSource.map((record) => (
              <Badge key={record.key} count={record.count} showZero />
            ))}
          </div>
          <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
            {dataSource.map((record) => (
              <div key={record.key} style={{ position: 'relative' }}>
                <button
                  class="ant-btn ant-btn-sm"
                  type="button"
                  onClick={() => {
                    openRow.value = record.key;
                  }}
                >
                  Actions
                </button>
                {openRow.value === record.key ? (
                  <div
                    role="menu"
                    style={{
                      position: 'absolute',
                      zIndex: 10,
                      padding: '4px',
                      background: '#fff',
                      border: '1px solid #d9d9d9',
                      borderRadius: '6px',
                    }}
                  >
                    {['view', 'archive'].map((key) => (
                      <button
                        key={key}
                        role="menuitem"
                        type="button"
                        onClick={() => {
                          lastAction.value = `${record.name}:${key}`;
                          openRow.value = '';
                        }}
                      >
                        {key === 'view' ? 'View' : 'Archive'}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      );
    },
  }),
};
