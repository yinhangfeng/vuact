import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Tooltip } from '../../src';

const meta: Meta = {
  title: 'Manual/Tooltip',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="tooltip-basic-story">
        <Tooltip title="prompt text">
          <span>Tooltip will show on mouse enter.</span>
        </Tooltip>
      </section>
    ),
  }),
};

export const ArrowControls: Story = {
  render: () => ({
    setup: () => () => (
      <section
        data-testid="tooltip-arrow-controls-story"
        style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
      >
        <Tooltip placement="topLeft" title="Edge tooltip" open>
          <button type="button">Align edge</button>
        </Tooltip>
        <Tooltip
          placement="topLeft"
          title="Center tooltip"
          arrow={{ pointAtCenter: true }}
          open
        >
          <button type="button">Arrow points to center</button>
        </Tooltip>
      </section>
    ),
  }),
};

export const ToggleDisabled: Story = {
  render: () => ({
    setup: () => {
      const disabled = ref(true);
      return () => (
        <section
          data-testid="tooltip-toggle-disabled-story"
          style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
        >
          <Tooltip title={disabled.value ? null : 'prompt text'}>
            <button
              type="button"
              onClick={() => {
                disabled.value = !disabled.value;
              }}
            >
              {disabled.value ? 'Enable' : 'Disable'}
            </button>
          </Tooltip>
        </section>
      );
    },
  }),
};
