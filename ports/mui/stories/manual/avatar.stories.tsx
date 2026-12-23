import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Avatar, AvatarGroup } from '../../src';

const meta: Meta = {
  title: 'Manual/Avatar',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-avatar-story">
        <Avatar>A</Avatar>
        <AvatarGroup max={2}>
          <Avatar>A</Avatar>
          <Avatar>B</Avatar>
          <Avatar>C</Avatar>
        </AvatarGroup>
      </section>
    ),
  }),
};
