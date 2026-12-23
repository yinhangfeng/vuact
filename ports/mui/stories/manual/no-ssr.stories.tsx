import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { NoSsr } from '../../src';

const meta: Meta = {
  title: 'Manual/NoSsr',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-no-ssr-story">
        <NoSsr>Client content</NoSsr>
      </section>
    ),
  }),
};
