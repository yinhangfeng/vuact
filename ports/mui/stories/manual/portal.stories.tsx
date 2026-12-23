import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Portal } from '../../src';

const meta: Meta = {
  title: 'Manual/Portal',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-portal-story">
        <Portal>
          <div>Portal content</div>
        </Portal>
      </section>
    ),
  }),
};
