import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Tab, Tabs } from '../../src';

const meta: Meta = {
  title: 'Manual/Tab',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-tab-story">
        <Tabs modelValue={0}>
          <Tab label="Tab" />
        </Tabs>
      </section>
    ),
  }),
};
