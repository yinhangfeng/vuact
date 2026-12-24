import { ref } from 'vue';
import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/Checkbox',
  component: portExports.Checkbox,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Checkbox {...({} as any)} />;
    },
  }),
};

export const ModelChecked = {
  render: () => ({
    setup() {
      const value = ref('before:checked');
      return () => {
        const componentProps = {
          checked: value.value,
        };
        return (
          <section data-testid="model-checked">
            <button
              data-testid="trigger-model-checked"
              type="button"
              onClick={() => {
                value.value = 'after:checked';
              }}
            >
              update checked
            </button>
            <output data-testid="state-model-checked">
              {String(value.value) || '∅'}
            </output>
            <portExports.Checkbox {...(componentProps as any)} />
          </section>
        );
      };
    },
  }),
};

export const EventOnUpdateChecked = {
  render: () => ({
    setup() {
      const count = ref(0);
      const props = {
        'onUpdate:checked': (..._args: unknown[]) => {
          count.value += 1;
        },
      };
      return () => (
        <section data-testid="event-onupdate-checked">
          <button
            data-testid="trigger-event-onupdate-checked"
            type="button"
            onClick={() => {
              props['onUpdate:checked']('playwright');
            }}
          >
            trigger onUpdate:checked
          </button>
          <output data-testid="state-event-onupdate-checked">
            {String(count.value)}
          </output>
          <portExports.Checkbox {...(props as any)} />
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
          <portExports.Checkbox {...({} as any)}>{slots}</portExports.Checkbox>
        </section>
      );
    },
  }),
};
