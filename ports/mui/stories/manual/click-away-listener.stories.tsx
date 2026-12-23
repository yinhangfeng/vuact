import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ClickAwayListener, Paper } from '../../src';

const meta: Meta = {
  title: 'Manual/ClickAwayListener',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-click-away-listener-story">
        <ClickAwayListener onClickAway={() => {}}>
          <Paper sx={{ p: 2 }}>Click away</Paper>
        </ClickAwayListener>
      </section>
    ),
  }),
};
