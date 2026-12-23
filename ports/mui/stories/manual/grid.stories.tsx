import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Grid, Paper } from '../../src';

const meta: Meta = {
  title: 'Manual/Grid',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-grid-story">
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Paper sx={{ p: 2 }}>Grid 1</Paper>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Paper sx={{ p: 2 }}>Grid 2</Paper>
          </Grid>
        </Grid>
      </section>
    ),
  }),
};
