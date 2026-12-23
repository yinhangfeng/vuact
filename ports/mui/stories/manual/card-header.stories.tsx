import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Card, CardHeader } from '../../src';

const meta: Meta = {
  title: 'Manual/CardHeader',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-card-header-story">
        <Card>
          <CardHeader title="Card header" subheader="Subheader" />
        </Card>
      </section>
    ),
  }),
};
