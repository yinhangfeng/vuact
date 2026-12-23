import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { InitColorSchemeScript } from '../../src';

const meta: Meta = {
  title: 'Manual/InitColorSchemeScript',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-init-color-scheme-script-story">
        <InitColorSchemeScript />
      </section>
    ),
  }),
};
