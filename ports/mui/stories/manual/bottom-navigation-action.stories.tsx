import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { BottomNavigationAction } from '../../src';

const meta: Meta = {
  title: 'Manual/BottomNavigationAction',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-bottom-navigation-action-story">
        <BottomNavigationAction label="Home" />
      </section>
    ),
  }),
};
