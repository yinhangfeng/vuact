import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { TabScrollButton } from '../../src';

const meta: Meta = {
  title: 'Manual/TabScrollButton',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-tab-scroll-button-story">
        <TabScrollButton direction="left" orientation="horizontal" />
      </section>
    ),
  }),
};
