import { h, ref } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Checkbox',
  component: portExports.Checkbox,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Checkbox);
    },
  }),
};

export const ModelChecked = {
  render: () => ({
    setup() {
      const value = ref('before:checked');
      return () =>
        h('section', { 'data-testid': 'model-checked' }, [
          h(
            'button',
            {
              'data-testid': 'trigger-model-checked',
              onClick: () => {
                value.value = 'after:checked';
              },
            },
            'update checked'
          ),
          h('output', { 'data-testid': 'state-model-checked' }, value.value),
          h(portExports.Checkbox, {
            checked: value.value,
          }),
        ]);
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
      return () =>
        h('section', { 'data-testid': 'event-onupdate-checked' }, [
          h(
            'button',
            {
              'data-testid': 'trigger-event-onupdate-checked',
              onClick: () => {
                props['onUpdate:checked']('playwright');
              },
            },
            'trigger onUpdate:checked'
          ),
          h(
            'output',
            { 'data-testid': 'state-event-onupdate-checked' },
            String(count.value)
          ),
          h(portExports.Checkbox, props),
        ]);
    },
  }),
};
