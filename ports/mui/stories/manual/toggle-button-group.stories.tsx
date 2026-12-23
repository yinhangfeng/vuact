import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ToggleButtonGroup, ToggleButton } from '../../src';

const meta: Meta = {
  title: 'Manual/ToggleButtonGroup',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-toggle-button-group-story">
        <ToggleButtonGroup exclusive>
          <ToggleButton value="left">Left</ToggleButton>
          <ToggleButton value="center">Center</ToggleButton>
          <ToggleButton value="right">Right</ToggleButton>
        </ToggleButtonGroup>
      </section>
    ),
  }),
};
