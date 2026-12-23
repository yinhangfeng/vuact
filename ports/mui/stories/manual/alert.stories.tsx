import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Alert } from '../../src';

const meta: Meta = {
  title: 'Manual/Alert',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-alert-story">
        <Alert severity="info">This is an info alert.</Alert>
        <Alert severity="success">Saved successfully.</Alert>
      </section>
    ),
  }),
};
