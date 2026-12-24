import { ref } from 'vue';
import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/Pagination',
  component: portExports.Pagination,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Pagination {...({} as any)} />;
    },
  }),
};

export const ModelPage = {
  render: () => ({
    setup() {
      const value = ref('before:page');
      return () => {
        const componentProps = {
          page: value.value,
        };
        return (
          <section data-testid="model-page">
            <button
              data-testid="trigger-model-page"
              type="button"
              onClick={() => {
                value.value = 'after:page';
              }}
            >
              update page
            </button>
            <output data-testid="state-model-page">
              {String(value.value) || '∅'}
            </output>
            <portExports.Pagination {...(componentProps as any)} />
          </section>
        );
      };
    },
  }),
};

export const EventOnUpdatePage = {
  render: () => ({
    setup() {
      const count = ref(0);
      const props = {
        'onUpdate:page': (..._args: unknown[]) => {
          count.value += 1;
        },
      };
      return () => (
        <section data-testid="event-onupdate-page">
          <button
            data-testid="trigger-event-onupdate-page"
            type="button"
            onClick={() => {
              props['onUpdate:page']('playwright');
            }}
          >
            trigger onUpdate:page
          </button>
          <output data-testid="state-event-onupdate-page">
            {String(count.value)}
          </output>
          <portExports.Pagination {...(props as any)} />
        </section>
      );
    },
  }),
};
