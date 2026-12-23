import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Progress } from '../../src';

const meta: Meta = {
  title: 'Manual/Progress',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="progress-basic-story">
        <Progress percent={50} />
      </section>
    ),
  }),
};

export const SizeVariants: Story = {
  render: () => ({
    setup: () => () => (
      <section
        data-testid="progress-size-story"
        style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
      >
        <h3>Line sizes</h3>
        <div style={{ width: '300px' }}>
          <Progress percent={50} />
          <Progress percent={50} size="small" />
          <Progress percent={50} size={[300, 20]} />
        </div>
        <h3>Circle sizes</h3>
        <div style={{ display: 'flex', gap: '30px', alignItems: 'center' }}>
          <Progress type="circle" percent={50} />
          <Progress type="circle" percent={50} size="small" />
          <Progress type="circle" percent={50} size={20} />
        </div>
        <h3>Dashboard sizes</h3>
        <div style={{ display: 'flex', gap: '30px', alignItems: 'center' }}>
          <Progress type="dashboard" percent={50} />
          <Progress type="dashboard" percent={50} size="small" />
          <Progress type="dashboard" percent={50} size={20} />
        </div>
        <h3>Steps sizes</h3>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <Progress steps={3} percent={50} />
          <Progress steps={3} percent={50} size="small" />
          <Progress steps={3} percent={50} size={20} />
          <Progress steps={3} percent={50} size={[20, 30]} />
        </div>
      </section>
    ),
  }),
};

export const CircleStatus: Story = {
  render: () => ({
    setup: () => () => (
      <section
        data-testid="progress-circle-story"
        style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Progress
            type="circle"
            railColor="#e6f4ff"
            percent={60}
            strokeWidth={20}
            size={14}
            format={(number?: number) => `进行中，已完成${number ?? 0}%`}
          />
          <span>代码发布</span>
        </div>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <div>
            <p>30%</p>
            <Progress type="circle" percent={30} size={80} />
          </div>
          <div>
            <p>70% exception</p>
            <Progress type="circle" percent={70} size={80} status="exception" />
          </div>
          <div>
            <p>100% success</p>
            <Progress type="circle" percent={100} size={80} />
          </div>
        </div>
      </section>
    ),
  }),
};
