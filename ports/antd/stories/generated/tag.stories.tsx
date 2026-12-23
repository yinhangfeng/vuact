import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/Tag',
  component: portExports.Tag,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Tag {...({} as any)} />;
    },
  }),
};

export const SlotCloseIcon = {
  render: () => ({
    setup() {
      const slots = {
        closeIcon: () => (
          <span data-testid="state-slot-closeicon-slot">slot:closeIcon</span>
        ),
      };
      return () => (
        <section data-testid="slot-closeicon">
          <output data-testid="state-slot-closeicon">slot:closeIcon</output>
          <portExports.Tag {...({} as any)}>{slots}</portExports.Tag>
        </section>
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
          <portExports.Tag {...({} as any)}>{slots}</portExports.Tag>
        </section>
      );
    },
  }),
};

export const SlotIcon = {
  render: () => ({
    setup() {
      const slots = {
        icon: () => <span data-testid="state-slot-icon-slot">slot:icon</span>,
      };
      return () => (
        <section data-testid="slot-icon">
          <output data-testid="state-slot-icon">slot:icon</output>
          <portExports.Tag {...({} as any)}>{slots}</portExports.Tag>
        </section>
      );
    },
  }),
};
