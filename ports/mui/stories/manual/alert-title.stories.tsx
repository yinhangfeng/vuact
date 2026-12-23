import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Alert, AlertTitle } from '../../src';

const meta: Meta = {
  title: 'Manual/AlertTitle',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-alert-title-story">
        <Alert severity="info">
          <AlertTitle>Info</AlertTitle>Alert content
        </Alert>
      </section>
    ),
  }),
};
