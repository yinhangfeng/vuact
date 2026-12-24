import { ref } from 'vue';
import { vNodeToElement } from 'vuact';
import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/SpeedDial',
  component: portExports.SpeedDial,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => (
        <portExports.SpeedDial
          {...({
            ariaLabel: 'Actions',
            icon: vNodeToElement(<portExports.SpeedDialIcon />),
          } as any)}
        />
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
          ...({
            ariaLabel: 'Actions',
            icon: vNodeToElement(<portExports.SpeedDialIcon />),
          } as any),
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
            <portExports.SpeedDial {...(componentProps as any)} />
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
        ...({
          ariaLabel: 'Actions',
          icon: vNodeToElement(<portExports.SpeedDialIcon />),
        } as any),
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
          <portExports.SpeedDial {...(props as any)} />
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
          <portExports.SpeedDial
            {...({
              ariaLabel: 'Actions',
              icon: vNodeToElement(<portExports.SpeedDialIcon />),
            } as any)}
          >
            {slots}
          </portExports.SpeedDial>
        </section>
      );
    },
  }),
};
