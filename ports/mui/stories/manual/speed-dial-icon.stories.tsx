import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { SpeedDialIcon } from '../../src';

const meta: Meta = {
  title: 'Manual/SpeedDialIcon',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-speed-dial-icon-story">
        <SpeedDialIcon />
      </section>
    ),
  }),
};
