import { ref } from 'vue';
import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/Switch',
  component: portExports.Switch,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Switch {...({} as any)} />;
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
            <portExports.Switch {...(componentProps as any)} />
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
          <portExports.Switch {...(props as any)} />
        </section>
      );
    },
  }),
};

export const SlotCheckedChildren = {
  render: () => ({
    setup() {
      const slots = {
        checkedChildren: () => (
          <span data-testid="state-slot-checkedchildren-slot">
            slot:checkedChildren
          </span>
        ),
      };
      return () => (
        <section data-testid="slot-checkedchildren">
          <output data-testid="state-slot-checkedchildren">
            slot:checkedChildren
          </output>
          <portExports.Switch {...({} as any)}>{slots}</portExports.Switch>
        </section>
      );
    },
  }),
};

export const SlotUnCheckedChildren = {
  render: () => ({
    setup() {
      const slots = {
        unCheckedChildren: () => (
          <span data-testid="state-slot-uncheckedchildren-slot">
            slot:unCheckedChildren
          </span>
        ),
      };
      return () => (
        <section data-testid="slot-uncheckedchildren">
          <output data-testid="state-slot-uncheckedchildren">
            slot:unCheckedChildren
          </output>
          <portExports.Switch {...({} as any)}>{slots}</portExports.Switch>
        </section>
      );
    },
  }),
};
