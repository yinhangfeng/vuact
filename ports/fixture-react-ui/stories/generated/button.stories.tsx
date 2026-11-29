import { h, ref } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Button',
  component: portExports.Button,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Button);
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
          h(portExports.Button, {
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
          h(portExports.Button, props),
        ]);
    },
  }),
};

export const SlotSuffixIcon = {
  render: () => ({
    setup() {
      return () =>
        h('section', { 'data-testid': 'slot-suffixicon' }, [
          h(
            'output',
            { 'data-testid': 'state-slot-suffixicon' },
            'slot:suffixIcon'
          ),
          h(portExports.Button, null, {
            suffixIcon: () =>
              h(
                'span',
                { 'data-testid': 'state-slot-suffixicon-slot' },
                'slot:suffixIcon'
              ),
          }),
        ]);
    },
  }),
};
