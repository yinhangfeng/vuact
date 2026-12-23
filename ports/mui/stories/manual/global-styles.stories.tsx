import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { GlobalStyles } from '../../src';

const meta: Meta = {
  title: 'Manual/GlobalStyles',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-global-styles-story">
        <GlobalStyles styles={{ body: { margin: 0 } }} />
      </section>
    ),
  }),
};
