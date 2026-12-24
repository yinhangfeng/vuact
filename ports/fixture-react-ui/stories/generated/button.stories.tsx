import { ref } from 'vue';
import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/Button',
  component: portExports.Button,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Button {...({} as any)} />;
    },
  }),
};

export const ModelModelValue = {
  render: () => ({
    setup() {
      const value = ref('before:modelValue');
      return () => {
        const componentProps = {
          modelValue: value.value,
        };
        return (
          <section data-testid="model-modelvalue">
            <button
              data-testid="trigger-model-modelvalue"
              type="button"
              onClick={() => {
                value.value = 'after:modelValue';
              }}
            >
              update modelValue
            </button>
            <output data-testid="state-model-modelvalue">
              {String(value.value) || '∅'}
            </output>
            <portExports.Button {...(componentProps as any)} />
          </section>
        );
      };
    },
  }),
};

export const EventOnUpdateModelValue = {
  render: () => ({
    setup() {
      const count = ref(0);
      const props = {
        'onUpdate:modelValue': (..._args: unknown[]) => {
          count.value += 1;
        },
      };
      return () => (
        <section data-testid="event-onupdate-modelvalue">
          <button
            data-testid="trigger-event-onupdate-modelvalue"
            type="button"
            onClick={() => {
              props['onUpdate:modelValue']('playwright');
            }}
          >
            trigger onUpdate:modelValue
          </button>
          <output data-testid="state-event-onupdate-modelvalue">
            {String(count.value)}
          </output>
          <portExports.Button {...(props as any)} />
        </section>
      );
    },
  }),
};

export const SlotSuffixIcon = {
  render: () => ({
    setup() {
      const slots = {
        suffixIcon: () => (
          <span data-testid="state-slot-suffixicon-slot">slot:suffixIcon</span>
        ),
      };
      return () => (
        <section data-testid="slot-suffixicon">
          <output data-testid="state-slot-suffixicon">slot:suffixIcon</output>
          <portExports.Button {...({} as any)}>{slots}</portExports.Button>
        </section>
      );
    },
  }),
};
