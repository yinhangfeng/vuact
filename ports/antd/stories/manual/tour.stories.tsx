import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Button, Tour } from '../../src';

const meta: Meta = {
  title: 'Manual/Tour',
};

export default meta;

type Story = StoryObj;

// Tour 的 target 需要稳定返回 HTMLElement，模板 ref 尚未挂载时回退到 body。

export const Basic: Story = {
  render: () => ({
    setup: () => {
      const open = ref(false);
      const ref1 = ref<HTMLElement | null>(null);
      const ref2 = ref<HTMLElement | null>(null);
      const ref3 = ref<HTMLElement | null>(null);

      const steps = [
        {
          title: 'Upload File',
          description: 'Put your files here.',
          target: () => ref1.value ?? document.body,
        },
        {
          title: 'Save',
          description: 'Save your changes.',
          target: () => ref2.value ?? document.body,
        },
        {
          title: 'Other Actions',
          description: 'Click to see other actions.',
          target: () => ref3.value ?? document.body,
        },
      ];

      return () => (
        <section
          data-testid="tour-basic-story"
          style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
        >
          <Button
            type="primary"
            onClick={() => {
              open.value = true;
            }}
          >
            Begin Tour
          </Button>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              ref={(element) => {
                ref1.value = element as HTMLElement | null;
              }}
            >
              Upload
            </button>
            <button
              type="button"
              ref={(element) => {
                ref2.value = element as HTMLElement | null;
              }}
            >
              Save
            </button>
            <button
              type="button"
              ref={(element) => {
                ref3.value = element as HTMLElement | null;
              }}
            >
              More
            </button>
          </div>
          <Tour
            open={open.value}
            onUpdate:open={(next: boolean) => {
              open.value = !!next;
            }}
            steps={steps}
          />
        </section>
      );
    },
  }),
};

export const ToggleSteps: Story = {
  render: () => ({
    setup: () => {
      const open = ref(false);
      const anchor = ref<HTMLElement | null>(null);

      const steps = [
        {
          title: 'Welcome',
          description: 'Take the tour.',
          target: () => anchor.value ?? document.body,
        },
      ];

      return () => (
        <section
          data-testid="tour-toggle-steps-story"
          style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
        >
          <p data-testid="tour-state">open: {String(open.value)}</p>
          <button
            type="button"
            ref={(element) => {
              anchor.value = element as HTMLElement | null;
            }}
          >
            Anchor
          </button>
          <Button
            type="primary"
            onClick={() => {
              open.value = true;
            }}
          >
            Begin Tour
          </Button>
          <Tour
            open={open.value}
            onUpdate:open={(next: boolean) => {
              open.value = !!next;
            }}
            steps={steps}
          />
        </section>
      );
    },
  }),
};
