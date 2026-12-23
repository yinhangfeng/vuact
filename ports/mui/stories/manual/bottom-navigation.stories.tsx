import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { BottomNavigation, BottomNavigationAction } from '../../src';

const meta: Meta = {
  title: 'Manual/BottomNavigation',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-bottom-navigation-story">
        <BottomNavigation>
          <BottomNavigationAction label="Home" />
          <BottomNavigationAction label="Settings" />
        </BottomNavigation>
      </section>
    ),
  }),
};
