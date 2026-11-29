import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Avatar, Badge } from '../../src';

const meta: Meta = {
  title: 'Manual/Avatar',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="avatar-manual-story">
        <p data-testid="avatar-story-marker">Avatar manual coverage</p>
        <Avatar>AB</Avatar>
      </section>
    ),
  }),
};

export const SizesAndShapes: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="avatar-sizes-story">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
          <Avatar size={64}>Large User</Avatar>
          <Avatar size="large">LU</Avatar>
          <Avatar>U</Avatar>
          <Avatar size="small">S</Avatar>
          <Avatar size={14}>XS</Avatar>
        </div>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '16px',
            marginTop: '16px',
          }}
        >
          <Avatar shape="square" size={64}>
            Square
          </Avatar>
          <Avatar shape="square" size="large">
            SQ
          </Avatar>
          <Avatar shape="square">Q</Avatar>
          <Avatar shape="square" size="small">
            SS
          </Avatar>
          <Avatar shape="square" size={14}>
            XS
          </Avatar>
        </div>
      </section>
    ),
  }),
};

export const WithBadge: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="avatar-badge-story">
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          <Badge count={1}>
            <Avatar shape="square">SQ</Avatar>
          </Badge>
          <Badge dot>
            <Avatar shape="square">DT</Avatar>
          </Badge>
          <span>dot status</span>
        </div>
      </section>
    ),
  }),
};

export const DynamicUserAndGap: Story = {
  render: () => ({
    setup: () => {
      const users = ['U', 'Lucy', 'Tom', 'Edward'];
      const colors = ['#f56a00', '#7265e6', '#ffbf00', '#00a2ae'];
      const gaps = [4, 3, 2, 1];
      const userIndex = ref(0);
      const gapIndex = ref(0);

      return () => (
        <section data-testid="avatar-dynamic-story">
          <Avatar
            style={{
              backgroundColor: colors[userIndex.value],
              verticalAlign: 'middle',
            }}
            size="large"
            gap={gaps[gapIndex.value]}
          >
            {users[userIndex.value]}
          </Avatar>
          <span data-testid="avatar-current-user" style={{ marginLeft: '8px' }}>
            user: {users[userIndex.value]}
          </span>
          <span data-testid="avatar-current-gap" style={{ marginLeft: '8px' }}>
            gap: {gaps[gapIndex.value]}
          </span>
          <button
            type="button"
            style={{ margin: '0 16px', verticalAlign: 'middle' }}
            onClick={() => {
              userIndex.value = (userIndex.value + 1) % users.length;
            }}
          >
            ChangeUser
          </button>
          <button
            type="button"
            style={{ verticalAlign: 'middle' }}
            onClick={() => {
              gapIndex.value = (gapIndex.value + 1) % gaps.length;
            }}
          >
            changeGap
          </button>
        </section>
      );
    },
  }),
};
