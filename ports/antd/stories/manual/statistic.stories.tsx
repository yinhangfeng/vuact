import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Statistic } from '../../src';

const meta: Meta = {
  title: 'Manual/Statistic',
};

export default meta;

type Story = StoryObj;

const gridStyle = {
  display: 'grid',
  gap: '16px',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
};

const cardStyle = {
  border: '1px solid #f0f0f0',
  borderRadius: '8px',
  padding: '16px',
};

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="statistic-basic-story" style={gridStyle}>
        <div style={cardStyle}>
          <Statistic title="Active Users" value={112893} />
        </div>
        <div style={cardStyle}>
          <Statistic
            title="Account Balance (CNY)"
            value={112893}
            precision={2}
          />
          <button style={{ marginTop: '16px' }} type="button">
            Recharge
          </button>
        </div>
        <div style={cardStyle}>
          <Statistic title="Active Users" value={112893} loading />
        </div>
      </section>
    ),
  }),
};

export const PrecisionValues: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="statistic-precision-story" style={gridStyle}>
        <div style={cardStyle}>
          <Statistic
            title="Account Balance (CNY)"
            value={112893}
            precision={2}
          />
        </div>
        <div style={cardStyle}>
          <Statistic
            title="Conversion Rate"
            value={93.5}
            precision={2}
            suffix="%"
          />
        </div>
      </section>
    ),
  }),
};

export const TrendCards: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="statistic-trend-story" style={gridStyle}>
        <div style={{ ...cardStyle, background: '#fff' }}>
          <Statistic
            title="Active"
            value={11.28}
            precision={2}
            styles={{ content: { color: '#3f8600' } }}
            prefix="up"
            suffix="%"
          />
        </div>
        <div style={{ ...cardStyle, background: '#fff' }}>
          <Statistic
            title="Idle"
            value={9.3}
            precision={2}
            styles={{ content: { color: '#cf1322' } }}
            prefix="down"
            suffix="%"
          />
        </div>
      </section>
    ),
  }),
};
