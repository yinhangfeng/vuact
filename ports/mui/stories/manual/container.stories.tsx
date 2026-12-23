import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Container, Paper } from '../../src';

const meta: Meta = {
  title: 'Manual/Container',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-container-story">
        <Container maxWidth="sm">
          <Paper sx={{ p: 2 }}>Container content</Paper>
        </Container>
      </section>
    ),
  }),
};
