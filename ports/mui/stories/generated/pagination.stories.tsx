import { h, ref } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Pagination',
  component: portExports.Pagination,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Pagination);
    },
  }),
};

export const ModelPage = {
  render: () => ({
    setup() {
      const value = ref('before:page');
      return () =>
        h('section', { 'data-testid': 'model-page' }, [
          h(
            'button',
            {
              'data-testid': 'trigger-model-page',
              onClick: () => {
                value.value = 'after:page';
              },
            },
            'update page'
          ),
          h('output', { 'data-testid': 'state-model-page' }, value.value),
          h(portExports.Pagination, {
            page: value.value,
          }),
        ]);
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
      return () =>
        h('section', { 'data-testid': 'event-onupdate-page' }, [
          h(
            'button',
            {
              'data-testid': 'trigger-event-onupdate-page',
              onClick: () => {
                props['onUpdate:page']('playwright');
              },
            },
            'trigger onUpdate:page'
          ),
          h(
            'output',
            { 'data-testid': 'state-event-onupdate-page' },
            String(count.value)
          ),
          h(portExports.Pagination, props),
        ]);
    },
  }),
};
