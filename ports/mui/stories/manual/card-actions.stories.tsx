import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Card, CardActions, Button, Typography } from '../../src';

const meta: Meta = {
  title: 'Manual/CardActions',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-card-actions-story">
        <Card>
          <CardActions>
            <Button size="small">Share</Button>
            <Button size="small">Learn more</Button>
          </CardActions>
        </Card>
      </section>
    ),
  }),
};
