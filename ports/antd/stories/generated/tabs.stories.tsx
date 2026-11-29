import { h, ref } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Tabs',
  component: portExports.Tabs,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Tabs);
    },
  }),
};

export const ModelActiveKey = {
  render: () => ({
    setup() {
      const value = ref('before:activeKey');
      return () =>
        h('section', { 'data-testid': 'model-activekey' }, [
          h(
            'button',
            {
              'data-testid': 'trigger-model-activekey',
              onClick: () => {
                value.value = 'after:activeKey';
              },
            },
            'update activeKey'
          ),
          h('output', { 'data-testid': 'state-model-activekey' }, value.value),
          h(portExports.Tabs, {
            activeKey: value.value,
          }),
        ]);
    },
  }),
};

export const EventOnUpdateActiveKey = {
  render: () => ({
    setup() {
      const count = ref(0);
      const props = {
        'onUpdate:activeKey': (..._args: unknown[]) => {
          count.value += 1;
        },
      };
      return () =>
        h('section', { 'data-testid': 'event-onupdate-activekey' }, [
          h(
            'button',
            {
              'data-testid': 'trigger-event-onupdate-activekey',
              onClick: () => {
                props['onUpdate:activeKey']('playwright');
              },
            },
            'trigger onUpdate:activeKey'
          ),
          h(
            'output',
            { 'data-testid': 'state-event-onupdate-activekey' },
            String(count.value)
          ),
          h(portExports.Tabs, props),
        ]);
    },
  }),
};
