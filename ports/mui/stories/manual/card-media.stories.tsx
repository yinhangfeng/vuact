import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Card, CardMedia } from '../../src';

const meta: Meta = {
  title: 'Manual/CardMedia',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-card-media-story">
        <Card>
          <CardMedia sx={{ height: 80, bgcolor: 'primary.main' }} />
        </Card>
      </section>
    ),
  }),
};
