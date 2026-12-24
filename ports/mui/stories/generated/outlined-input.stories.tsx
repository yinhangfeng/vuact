import { ref } from 'vue';
import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/OutlinedInput',
  component: portExports.OutlinedInput,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.OutlinedInput {...({} as any)} />;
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
            <portExports.OutlinedInput {...(componentProps as any)} />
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
          <portExports.OutlinedInput {...(props as any)} />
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
          <portExports.OutlinedInput {...({} as any)}>
            {slots}
          </portExports.OutlinedInput>
        </section>
      );
    },
  }),
};
