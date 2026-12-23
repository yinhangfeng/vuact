import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/Link',
  component: portExports.Link,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Link {...({} as any)} />;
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
          <portExports.Link {...({} as any)}>{slots}</portExports.Link>
        </section>
      );
    },
  }),
};
