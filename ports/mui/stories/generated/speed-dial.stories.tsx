import { h, ref } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/SpeedDial',
  component: portExports.SpeedDial,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.SpeedDial, { ariaLabel: 'speed dial' });
    },
  }),
};

export const ModelOpen = {
  render: () => ({
    setup() {
      const value = ref(false);
      return () =>
        h('section', { 'data-testid': 'model-open' }, [
          h(
            'button',
            {
              'data-testid': 'trigger-model-open',
              onClick: () => {
                value.value = true;
              },
            },
            'update open'
          ),
          h(
            'output',
            { 'data-testid': 'state-model-open' },
            value.value ? 'after:open' : 'before:open'
          ),
          h(portExports.SpeedDial, {
            ariaLabel: 'speed dial',
            open: value.value,
          }),
        ]);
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
      return () =>
        h('section', { 'data-testid': 'event-onupdate-open' }, [
          h(
            'button',
            {
              'data-testid': 'trigger-event-onupdate-open',
              onClick: () => {
                props['onUpdate:open']('playwright');
              },
            },
            'trigger onUpdate:open'
          ),
          h(
            'output',
            { 'data-testid': 'state-event-onupdate-open' },
            String(count.value)
          ),
          h(portExports.SpeedDial, {
            ariaLabel: 'speed dial',
            ...props,
          }),
        ]);
    },
  }),
};
