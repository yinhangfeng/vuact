import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Tabs, Tab } from '../../src';

const meta: Meta = {
  title: 'Manual/Tabs',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-tabs-story">
        <Tabs
          modelValue={0}
          v-slots={{
            default: () => [<Tab label="One" />, <Tab label="Two" />],
          }}
        />
      </section>
    ),
  }),
};
