import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Card, CardContent, Typography } from '../../src';

const meta: Meta = {
  title: 'Manual/Card',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-card-story">
        <Card sx={{ maxWidth: 320 }}>
          <CardContent>
            <Typography variant="h6">Card title</Typography>
            <Typography color="text.secondary">Card content</Typography>
          </CardContent>
        </Card>
      </section>
    ),
  }),
};
