import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { vNodeToElement } from 'vuact';
import { SpeedDialAction, Icon } from '../../src';

const meta: Meta = {
  title: 'Manual/SpeedDialAction',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-speed-dial-action-story">
        <SpeedDialAction
          icon={vNodeToElement(<Icon>add</Icon>)}
          {...({ tooltipTitle: 'Add' } as any)}
        />
      </section>
    ),
  }),
};
