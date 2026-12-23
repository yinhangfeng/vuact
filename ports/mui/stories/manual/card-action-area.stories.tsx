import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Card, CardActionArea, CardContent, Typography } from '../../src';

const meta: Meta = {
  title: 'Manual/CardActionArea',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-card-action-area-story">
        <Card sx={{ maxWidth: 320 }}>
          <CardActionArea>
            <CardContent>
              <Typography>Action area</Typography>
            </CardContent>
          </CardActionArea>
        </Card>
      </section>
    ),
  }),
};
