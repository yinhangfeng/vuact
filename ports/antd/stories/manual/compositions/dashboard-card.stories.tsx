// 数据展示组合：Card + Statistic + Progress + Space + Tag
// 覆盖 task 3.2 — 卡片承载多组数据展示。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Card, Progress, Space, Statistic, Tag } from '../../../src';

const meta: Meta = {
  title: 'Manual/Compositions/DashboardCard',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="dashboard-card-composition">
        <Card title="销售概览" style={{ width: 360 }}>
          {{
            extra: () => <Tag color="success">健康</Tag>,
            default: () => (
              <Space
                direction="vertical"
                size="large"
                style={{ width: '100%' }}
              >
                <Statistic
                  title="成交额"
                  value={128000}
                  prefix="¥"
                  precision={2}
                />
                <Statistic title="订单数" value={932} />
                <Progress percent={76} status="active" />
                <Progress percent={100} status="success" showInfo />
              </Space>
            ),
          }}
        </Card>
      </section>
    ),
  }),
};
