import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Badge, Avatar } from '../../src';

const meta: Meta = {
  title: 'Manual/Badge',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-badge-story">
        <Badge badgeContent={4} color="primary">
          <Avatar>A</Avatar>
        </Badge>
      </section>
    ),
  }),
};
