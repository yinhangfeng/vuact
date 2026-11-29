// @ts-nocheck
// 布局导航组合：Layout + Menu + Breadcrumb
// 覆盖 task 3.3 — 顶部导航 + 面包屑 + 侧栏 Menu 切换。
import { h, ref } from 'vue';
import { Breadcrumb, Menu } from '../../../src';

const meta = {
  title: 'Manual/Compositions/NavigationShell',
};

export default meta;

const items = [
  { key: 'dashboard', label: '仪表盘' },
  { key: 'orders', label: '订单' },
  { key: 'settings', label: '设置' },
];

export const Basic = {
  render: () => ({
    setup: () => {
      const selected = ref('dashboard');

      return () =>
        h('section', { 'data-testid': 'navigation-shell-composition' }, [
          h(Breadcrumb, {
            items: [
              { title: '首页' },
              { title: '工作台' },
              { title: '仪表盘' },
            ],
          }),
          h(
            'p',
            { 'data-testid': 'navigation-shell-state' },
            `selected: ${selected.value}`
          ),
          h(
            'div',
            {
              style: {
                display: 'flex',
                gap: 16,
                marginTop: 16,
                minHeight: 240,
              },
            },
            [
              h(Menu, {
                mode: 'inline',
                style: { width: 200 },
                selectedKeys: [selected.value],
                items,
                onClick: (event) => {
                  selected.value = event.key;
                },
              }),
              h(
                'div',
                { style: { padding: 16, flex: 1 } },
                `当前页面：${selected.value}`
              ),
            ]
          ),
        ]);
    },
  }),
};
