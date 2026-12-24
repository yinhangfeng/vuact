import { ref } from 'vue';
import { vNodeToElement } from 'vuact';
import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/Autocomplete',
  component: portExports.Autocomplete,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => (
        <portExports.Autocomplete
          {...({
            options: ['The Godfather', 'Pulp Fiction'],
            renderInput: (params: any) =>
              vNodeToElement(
                <portExports.TextField {...params} label="Movie" />
              ),
          } as any)}
        />
      );
    },
  }),
};

export const ModelModelValue = {
  render: () => ({
    setup() {
      const value = ref('before:modelValue');
      return () => {
        const componentProps = {
          ...({
            options: ['The Godfather', 'Pulp Fiction'],
            renderInput: (params: any) =>
              vNodeToElement(
                <portExports.TextField {...params} label="Movie" />
              ),
          } as any),
          modelValue: value.value,
        };
        return (
          <section data-testid="model-modelvalue">
            <button
              data-testid="trigger-model-modelvalue"
              type="button"
              onClick={() => {
                value.value = 'after:modelValue';
              }}
            >
              update modelValue
            </button>
            <output data-testid="state-model-modelvalue">
              {String(value.value) || '∅'}
            </output>
            <portExports.Autocomplete {...(componentProps as any)} />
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
        ...({
          options: ['The Godfather', 'Pulp Fiction'],
          renderInput: (params: any) =>
            vNodeToElement(<portExports.TextField {...params} label="Movie" />),
        } as any),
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
          <portExports.Autocomplete {...(props as any)} />
        </section>
      );
    },
  }),
};
