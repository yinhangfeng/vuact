import { vNodeToElement } from 'vuact';
import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/FormControlLabel',
  component: portExports.FormControlLabel,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => (
        <portExports.FormControlLabel
          {...({ control: vNodeToElement(<portExports.Checkbox />) } as any)}
        >
          <span>Label</span>
        </portExports.FormControlLabel>
      );
    },
  }),
};

export const SlotDefault = {
  render: () => ({
    setup() {
      const slots = {
        default: () => (
          <span data-testid="state-slot-default-slot">slot:default</span>
        ),
      };
      return () => (
        <section data-testid="slot-default">
          <output data-testid="state-slot-default">slot:default</output>
          <portExports.FormControlLabel
            {...({ control: vNodeToElement(<portExports.Checkbox />) } as any)}
          >
            {slots}
          </portExports.FormControlLabel>
        </section>
      );
    },
  }),
};
