// 布局导航组合：Layout + Menu + Breadcrumb
// 覆盖 task 3.3 — 顶部导航 + 面包屑 + 侧栏 Menu 切换。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Breadcrumb, Menu } from '../../../src';

const meta: Meta = {
  title: 'Manual/Compositions/NavigationShell',
};

export default meta;

type Story = StoryObj;

const items = [
  { key: 'dashboard', label: '仪表盘' },
  { key: 'orders', label: '订单' },
  { key: 'settings', label: '设置' },
];

export const Basic: Story = {
  render: () => ({
    setup: () => {
      const selected = ref('dashboard');

      return () => (
        <section data-testid="navigation-shell-composition">
          <Breadcrumb
            items={[
              { title: '首页' },
              { title: '工作台' },
              { title: '仪表盘' },
            ]}
          />
          <p data-testid="navigation-shell-state">selected: {selected.value}</p>
          <div
            style={{
              display: 'flex',
              gap: 16,
              marginTop: 16,
              minHeight: 240,
            }}
          >
            <Menu
              mode="inline"
              style={{ width: 200 }}
              selectedKeys={[selected.value]}
              items={items}
              onClick={(event: { key: string }) => {
                selected.value = event.key;
              }}
            />
            <div style={{ padding: 16, flex: 1 }}>
              当前页面：{selected.value}
            </div>
          </div>
        </section>
      );
    },
  }),
};
