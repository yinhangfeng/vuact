import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Button } from '../../src';

const meta: Meta = {
  title: 'Manual/Button',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-button-story">
        <Button variant="contained">Contained</Button>
        <Button variant="outlined">Outlined</Button>
        <Button variant="text">Text</Button>
      </section>
    ),
  }),
};
