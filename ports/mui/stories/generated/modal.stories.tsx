import { ref } from 'vue';
import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/Modal',
  component: portExports.Modal,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => (
        <portExports.Modal {...({} as any)}>
          <portExports.Box>Modal content</portExports.Box>
        </portExports.Modal>
      );
    },
  }),
};

export const ModelOpen = {
  render: () => ({
    setup() {
      const value = ref(false);
      return () => {
        const componentProps = {
          open: value.value,
        };
        return (
          <section data-testid="model-open">
            <button
              data-testid="trigger-model-open"
              type="button"
              onClick={() => {
                value.value = true;
              }}
            >
              update open
            </button>
            <output data-testid="state-model-open">
              {String(value.value ? 'after:open' : 'before:open') || '∅'}
            </output>
            <portExports.Modal {...(componentProps as any)}>
              <portExports.Box>Modal content</portExports.Box>
            </portExports.Modal>
          </section>
        );
      };
    },
  }),
};

export const EventOnUpdateOpen = {
  render: () => ({
    setup() {
      const count = ref(0);
      const props = {
        'onUpdate:open': (..._args: unknown[]) => {
          count.value += 1;
        },
      };
      return () => (
        <section data-testid="event-onupdate-open">
          <button
            data-testid="trigger-event-onupdate-open"
            type="button"
            onClick={() => {
              props['onUpdate:open']('playwright');
            }}
          >
            trigger onUpdate:open
          </button>
          <output data-testid="state-event-onupdate-open">
            {String(count.value)}
          </output>
          <portExports.Modal {...(props as any)}>
            <portExports.Box>Modal content</portExports.Box>
          </portExports.Modal>
        </section>
      );
    },
  }),
};

export const SlotDefault = {
  render: () => ({
    setup() {
      const slots = {
        default: () => (
          <span data-testid="state-slot-default-slot">slot:default</span>
        ),
      };
      return () => (
        <section data-testid="slot-default">
          <output data-testid="state-slot-default">slot:default</output>
          <portExports.Modal {...({} as any)}>{slots}</portExports.Modal>
        </section>
      );
    },
  }),
};
