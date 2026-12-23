import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { AvatarGroup, Avatar } from '../../src';

const meta: Meta = {
  title: 'Manual/AvatarGroup',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-avatar-group-story">
        <AvatarGroup max={3}>
          <Avatar>A</Avatar>
          <Avatar>B</Avatar>
          <Avatar>C</Avatar>
          <Avatar>D</Avatar>
        </AvatarGroup>
      </section>
    ),
  }),
};
