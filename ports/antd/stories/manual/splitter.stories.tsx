import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Splitter, SplitterPanel } from '../../src';

const meta: Meta = {
  title: 'Manual/Splitter',
};

export default meta;

type Story = StoryObj;

const panelContent = (text: string) => (
  <div
    style={{
      alignItems: 'center',
      color: '#8c8c8c',
      display: 'flex',
      fontWeight: 600,
      height: '100%',
      justifyContent: 'center',
      whiteSpace: 'nowrap',
    }}
    innerHTML={text}
  />
);

const panel = (props: Record<string, unknown>, text: string) => (
  <SplitterPanel {...props}>{panelContent(text)}</SplitterPanel>
);

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="splitter-basic-story">
        <Splitter
          style={{
            boxShadow: '0 0 10px rgba(0, 0, 0, 0.1)',
            height: '200px',
          }}
        >
          {panel({ defaultSize: '40%', min: '20%', max: '70%' }, 'First')}
          {panel({}, 'Second')}
        </Splitter>
      </section>
    ),
  }),
};

export const Collapsible: Story = {
  render: () => ({
    setup: () => {
      const motion = ref(true);

      return () => (
        <section
          data-testid="splitter-collapsible-story"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
          }}
        >
          <p data-testid="splitter-motion-state">
            motion: {motion.value ? 'on' : 'off'}
          </p>
          <button
            type="button"
            onClick={() => {
              motion.value = !motion.value;
            }}
          >
            Toggle motion
          </button>
          <Splitter
            collapsible={{ motion: motion.value }}
            style={{
              boxShadow: '0 0 10px rgba(0, 0, 0, 0.1)',
              height: '200px',
            }}
          >
            {panel({ collapsible: true, min: '20%' }, 'First')}
            {panel({ collapsible: true }, 'Second')}
          </Splitter>
          <Splitter
            collapsible={{ motion: motion.value }}
            orientation="vertical"
            style={{
              boxShadow: '0 0 10px rgba(0, 0, 0, 0.1)',
              height: '260px',
            }}
          >
            {panel({ collapsible: true, min: '20%' }, 'Vertical First')}
            {panel({ collapsible: true }, 'Vertical Second')}
          </Splitter>
        </section>
      );
    },
  }),
};

export const CollapsibleIcon: Story = {
  render: () => ({
    setup: () => {
      const mode = ref<boolean | 'auto'>(true);
      const label = () => {
        if (mode.value === 'auto') {
          return 'Auto';
        }

        return mode.value ? 'True' : 'False';
      };

      const collapsible = () => ({
        end: true,
        showCollapsibleIcon: mode.value,
        start: true,
      });

      return () => (
        <section data-testid="splitter-icon-story">
          <p data-testid="splitter-icon-state">{label()}</p>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
            <button
              type="button"
              onClick={() => {
                mode.value = 'auto';
              }}
            >
              Auto
            </button>
            <button
              type="button"
              onClick={() => {
                mode.value = true;
              }}
            >
              True
            </button>
            <button
              type="button"
              onClick={() => {
                mode.value = false;
              }}
            >
              False
            </button>
          </div>
          <Splitter
            style={{
              boxShadow: '0 0 10px rgba(0, 0, 0, 0.1)',
              height: '200px',
            }}
          >
            {panel({ collapsible: collapsible(), min: '20%' }, 'First')}
            {panel({ collapsible: collapsible() }, 'Second')}
            {panel({ collapsible: collapsible() }, 'Third')}
          </Splitter>
        </section>
      );
    },
  }),
};
