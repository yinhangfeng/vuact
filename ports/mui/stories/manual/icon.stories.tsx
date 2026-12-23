import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Icon } from '../../src';

const meta: Meta = {
  title: 'Manual/Icon',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-icon-story">
        <Icon color="primary">star</Icon>
      </section>
    ),
  }),
};
