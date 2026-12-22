import dayjs from 'dayjs';
import { ref } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/DatePicker',
  component: portExports.DatePicker,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.DatePicker {...({} as any)} />;
    },
  }),
};

export const ModelModelValue = {
  render: () => ({
    setup() {
      const value = ref(dayjs('2020-01-01'));
      return () => {
        const componentProps = {
          modelValue: value.value,
        };
        return (
          <section data-testid="model-modelvalue">
            <button
              data-testid="trigger-model-modelvalue"
              type="button"
              onClick={() => {
                value.value = dayjs('2021-02-03');
              }}
            >
              update modelValue
            </button>
            <output data-testid="state-model-modelvalue">
              {value.value.format('YYYY-MM-DD')}
            </output>
            <portExports.DatePicker {...(componentProps as any)} />
          </section>
        );
      };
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
      return () => (
        <section data-testid="event-onupdate-modelvalue">
          <button
            data-testid="trigger-event-onupdate-modelvalue"
            type="button"
            onClick={() => {
              props['onUpdate:modelValue']('playwright');
            }}
          >
            trigger onUpdate:modelValue
          </button>
          <output data-testid="state-event-onupdate-modelvalue">
            {String(count.value)}
          </output>
          <portExports.DatePicker {...(props as any)} />
        </section>
      );
    },
  }),
};
