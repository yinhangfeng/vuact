import * as portExports from '../../src';

export default {
  title: 'Generated/Layout',
  component: portExports.Layout,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Layout {...({} as any)} />;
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
          <portExports.Layout {...({} as any)}>{slots}</portExports.Layout>
        </section>
      );
    },
  }),
};
