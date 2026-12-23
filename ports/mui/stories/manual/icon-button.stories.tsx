import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { IconButton, Icon } from '../../src';

const meta: Meta = {
  title: 'Manual/IconButton',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-icon-button-story">
        <IconButton aria-label="star">
          <Icon>star</Icon>
        </IconButton>
      </section>
    ),
  }),
};
