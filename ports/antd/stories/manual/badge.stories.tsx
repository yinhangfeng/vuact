import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { vNodeToElement } from 'vuact';
import { ref } from 'vue';
import { Badge, Switch } from '../../src';

const meta: Meta = {
  title: 'Manual/Badge',
};

export default meta;

type Story = StoryObj;

const avatarStyle = {
  backgroundColor: '#1677ff',
  color: '#fff',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '40px',
  height: '40px',
} as const;

const avatarBox = (label: string) => (
  <span class="ant-avatar ant-avatar-square ant-avatar-lg" style={avatarStyle}>
    {label}
  </span>
);

const badgeRowStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '24px',
  marginBottom: '16px',
};

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="badge-manual-story">
        <p data-testid="badge-story-marker">Badge manual coverage</p>
        <Badge count={7} title="未读消息">
          <span>消息入口</span>
        </Badge>
      </section>
    ),
  }),
};

export const CountVariants: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="badge-count-story">
        <div style={badgeRowStyle}>
          <Badge count={5}>{avatarBox('A')}</Badge>
          <Badge count={0} showZero>
            {avatarBox('B')}
          </Badge>
          <Badge
            count={vNodeToElement(
              <span style={{ color: '#f5222d' }}>clock alert</span>
            )}
          >
            {avatarBox('C')}
          </Badge>
        </div>
      </section>
    ),
  }),
};

export const SizeVariants: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="badge-size-story">
        <div style={badgeRowStyle}>
          <span>medium</span>
          <Badge size="default" count={5}>
            {avatarBox('M')}
          </Badge>
          <span>small</span>
          <Badge size="small" count={5}>
            {avatarBox('S')}
          </Badge>
        </div>
      </section>
    ),
  }),
};

export const DynamicControls: Story = {
  render: () => ({
    setup: () => {
      const count = ref(5);
      const show = ref(true);

      return () => (
        <section data-testid="badge-dynamic-story">
          <div style={badgeRowStyle}>
            <Badge count={count.value}>{avatarBox('D')}</Badge>
            <button
              aria-label="decline"
              class="ant-btn"
              type="button"
              onClick={() => {
                count.value = Math.max(count.value - 1, 0);
              }}
            >
              decline
            </button>
            <button
              aria-label="increase"
              class="ant-btn"
              type="button"
              onClick={() => {
                count.value += 1;
              }}
            >
              increase
            </button>
            <button
              aria-label="random"
              class="ant-btn"
              type="button"
              onClick={() => {
                count.value = 42;
              }}
            >
              random
            </button>
          </div>
          <p data-testid="badge-current-count">count: {count.value}</p>
          <div style={badgeRowStyle}>
            <Badge dot={show.value}>{avatarBox('dot')}</Badge>
            <Switch
              checked={show.value}
              onUpdate:checked={(checked: boolean) => {
                show.value = checked;
              }}
            />
            <span data-testid="badge-dot-state">
              {show.value ? 'shown' : 'hidden'}
            </span>
          </div>
        </section>
      );
    },
  }),
};
