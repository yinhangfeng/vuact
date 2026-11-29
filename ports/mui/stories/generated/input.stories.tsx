import { h, ref } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Input',
  component: portExports.Input,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Input);
    },
  }),
};

export const ModelModelValue = {
  render: () => ({
    setup() {
      const value = ref('before:modelValue');
      return () =>
        h('section', { 'data-testid': 'model-modelvalue' }, [
          h(
            'button',
            {
              'data-testid': 'trigger-model-modelvalue',
              onClick: () => {
                value.value = 'after:modelValue';
              },
            },
            'update modelValue'
          ),
          h('output', { 'data-testid': 'state-model-modelvalue' }, value.value),
          h(portExports.Input, {
            modelValue: value.value,
          }),
        ]);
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
      return () =>
        h('section', { 'data-testid': 'event-onupdate-modelvalue' }, [
          h(
            'button',
            {
              'data-testid': 'trigger-event-onupdate-modelvalue',
              onClick: () => {
                props['onUpdate:modelValue']('playwright');
              },
            },
            'trigger onUpdate:modelValue'
          ),
          h(
            'output',
            { 'data-testid': 'state-event-onupdate-modelvalue' },
            String(count.value)
          ),
          h(portExports.Input, props),
        ]);
    },
  }),
};
