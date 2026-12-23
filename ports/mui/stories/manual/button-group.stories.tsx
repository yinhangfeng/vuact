import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ButtonGroup, Button } from '../../src';

const meta: Meta = {
  title: 'Manual/ButtonGroup',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-button-group-story">
        <ButtonGroup variant="contained">
          <Button>One</Button>
          <Button>Two</Button>
          <Button>Three</Button>
        </ButtonGroup>
      </section>
    ),
  }),
};
