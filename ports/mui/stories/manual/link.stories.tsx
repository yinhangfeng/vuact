import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Link } from '../../src';

const meta: Meta = {
  title: 'Manual/Link',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-link-story">
        <Link href="#">MUI Link</Link>
      </section>
    ),
  }),
};
