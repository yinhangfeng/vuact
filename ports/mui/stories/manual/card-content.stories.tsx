import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Card, CardContent, Typography } from '../../src';

const meta: Meta = {
  title: 'Manual/CardContent',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-card-content-story">
        <Card>
          <CardContent>
            <Typography>Card content</Typography>
          </CardContent>
        </Card>
      </section>
    ),
  }),
};
