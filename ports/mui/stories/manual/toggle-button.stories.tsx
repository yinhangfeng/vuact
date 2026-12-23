import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ToggleButton } from '../../src';

const meta: Meta = {
  title: 'Manual/ToggleButton',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-toggle-button-story">
        <ToggleButton value="bold" selected>
          Bold
        </ToggleButton>
      </section>
    ),
  }),
};
