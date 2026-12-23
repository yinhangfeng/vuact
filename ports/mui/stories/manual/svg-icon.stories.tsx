import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { SvgIcon } from '../../src';

const meta: Meta = {
  title: 'Manual/SvgIcon',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-svg-icon-story">
        <SvgIcon color="action">
          <path d="M12 2l3 7h7l-5.5 4.5L18 21l-6-4-6 4 1.5-7.5L2 9h7z" />
        </SvgIcon>
      </section>
    ),
  }),
};
