import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Switch } from '../../src';

const meta: Meta = {
  title: 'Manual/Switch',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-switch-story">
        <Switch defaultChecked />
        <Switch />
      </section>
    ),
  }),
};
