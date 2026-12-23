import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Breadcrumbs, Link, Typography } from '../../src';

const meta: Meta = {
  title: 'Manual/Breadcrumbs',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-breadcrumbs-story">
        <Breadcrumbs>
          <Link href="#">Home</Link>
          <Link href="#">Catalog</Link>
          <Typography>Item</Typography>
        </Breadcrumbs>
      </section>
    ),
  }),
};
