import { ref } from 'vue';
import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/Tabs',
  component: portExports.Tabs,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Tabs {...({} as any)} />;
    },
  }),
};

export const ModelActiveKey = {
  render: () => ({
    setup() {
      const value = ref('before:activeKey');
      return () => {
        const componentProps = {
          activeKey: value.value,
        };
        return (
          <section data-testid="model-activekey">
            <button
              data-testid="trigger-model-activekey"
              type="button"
              onClick={() => {
                value.value = 'after:activeKey';
              }}
            >
              update activeKey
            </button>
            <output data-testid="state-model-activekey">
              {String(value.value) || '∅'}
            </output>
            <portExports.Tabs {...(componentProps as any)} />
          </section>
        );
      };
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
      return () => (
        <section data-testid="event-onupdate-activekey">
          <button
            data-testid="trigger-event-onupdate-activekey"
            type="button"
            onClick={() => {
              props['onUpdate:activeKey']('playwright');
            }}
          >
            trigger onUpdate:activeKey
          </button>
          <output data-testid="state-event-onupdate-activekey">
            {String(count.value)}
          </output>
          <portExports.Tabs {...(props as any)} />
        </section>
      );
    },
  }),
};
