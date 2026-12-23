import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ButtonBase } from '../../src';

const meta: Meta = {
  title: 'Manual/ButtonBase',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-button-base-story">
        <ButtonBase sx={{ p: 1, border: '1px solid #ddd' }}>
          ButtonBase
        </ButtonBase>
      </section>
    ),
  }),
};
