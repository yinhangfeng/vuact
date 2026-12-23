import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ListSubheader } from '../../src';

const meta: Meta = {
  title: 'Manual/ListSubheader',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-list-subheader-story">
        <ListSubheader>Subheader</ListSubheader>
      </section>
    ),
  }),
};
