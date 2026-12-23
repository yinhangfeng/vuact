import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { CssBaseline } from '../../src';

const meta: Meta = {
  title: 'Manual/CssBaseline',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-css-baseline-story">
        <CssBaseline />
      </section>
    ),
  }),
};
