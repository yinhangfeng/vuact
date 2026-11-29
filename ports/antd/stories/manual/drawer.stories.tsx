import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Button, Drawer } from '../../src';

const meta: Meta = {
  title: 'Manual/Drawer',
};

export default meta;

type Story = StoryObj;

const drawerParagraphs = () => (
  <>
    <p>Some contents...</p>
    <p>Some contents...</p>
    <p>Some contents...</p>
  </>
);

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="drawer-manual-story">
        <p data-testid="drawer-story-marker">Drawer manual coverage</p>
        <Drawer open title="抽屉标题" getContainer={false}>
          抽屉内容
        </Drawer>
      </section>
    ),
  }),
};

export const ControlledOpen: Story = {
  render: () => ({
    setup: () => {
      const open = ref(false);

      return () => (
        <section data-testid="drawer-controlled-story">
          <Button
            type="primary"
            onClick={() => {
              open.value = true;
            }}
          >
            Open
          </Button>
          <p data-testid="drawer-open-state">
            {open.value ? 'open' : 'closed'}
          </p>
          <Drawer
            title="Basic Drawer"
            open={open.value}
            getContainer={false}
            closable={{ 'aria-label': 'Close Button' }}
            onUpdate:open={(value: boolean) => {
              open.value = value;
            }}
          >
            <button
              type="button"
              onClick={() => {
                open.value = false;
              }}
            >
              Close Drawer
            </button>
            {drawerParagraphs()}
          </Drawer>
        </section>
      );
    },
  }),
};

export const SizeVariants: Story = {
  render: () => ({
    setup: () => {
      const open = ref(false);
      const size = ref('default');

      return () => (
        <section data-testid="drawer-size-story">
          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
            {['default', 'large', '500px'].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => {
                  size.value = value;
                }}
              >
                {value}
              </button>
            ))}
          </div>
          <p data-testid="drawer-size-state">{size.value}</p>
          <Button
            type="primary"
            onClick={() => {
              open.value = true;
            }}
          >
            Open Drawer
          </Button>
          <Drawer
            title={`${size.value} Drawer`}
            placement="right"
            size={size.value === 'default' ? undefined : size.value}
            open={open.value}
            getContainer={false}
            onUpdate:open={(value: boolean) => {
              open.value = value;
            }}
          >
            <button
              type="button"
              onClick={() => {
                open.value = false;
              }}
            >
              Close Size Drawer
            </button>
            {drawerParagraphs()}
          </Drawer>
        </section>
      );
    },
  }),
};

export const ClosablePlacement: Story = {
  render: () => ({
    setup: () => {
      const open = ref(false);

      return () => (
        <section data-testid="drawer-closable-story">
          <Button
            type="primary"
            onClick={() => {
              open.value = true;
            }}
          >
            Open Closable Drawer
          </Button>
          <Drawer
            title="Drawer Closable Placement"
            open={open.value}
            getContainer={false}
            closable={{ placement: 'end' }}
            onUpdate:open={(value: boolean) => {
              open.value = value;
            }}
          >
            <p>Some contents...</p>
            <p>Some contents...</p>
            <p>Take a look at the top-right corner...</p>
          </Drawer>
        </section>
      );
    },
  }),
};
