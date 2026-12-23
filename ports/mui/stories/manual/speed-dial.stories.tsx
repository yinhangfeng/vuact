import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { vNodeToElement } from 'vuact';
import { SpeedDial, SpeedDialAction, SpeedDialIcon, Icon } from '../../src';

const meta: Meta = {
  title: 'Manual/SpeedDial',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-speed-dial-story" style={{ height: '160px' }}>
        <SpeedDial
          ariaLabel="SpeedDial actions"
          icon={vNodeToElement(<SpeedDialIcon />)}
        >
          <SpeedDialAction
            icon={vNodeToElement(<Icon>add</Icon>)}
            {...({ tooltipTitle: 'Add' } as any)}
          />
          <SpeedDialAction
            icon={vNodeToElement(<Icon>edit</Icon>)}
            {...({ tooltipTitle: 'Edit' } as any)}
          />
        </SpeedDial>
      </section>
    ),
  }),
};
