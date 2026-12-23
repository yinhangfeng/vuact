import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Unstable_TrapFocus, Paper, Button } from '../../src';

const meta: Meta = {
  title: 'Manual/Unstable_TrapFocus',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-unstable-trap-focus-story">
        <Unstable_TrapFocus open>
          <Paper sx={{ p: 2 }}>
            <Button>Focusable button</Button>
          </Paper>
        </Unstable_TrapFocus>
      </section>
    ),
  }),
};
