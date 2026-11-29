import * as portExports from '../../src';

export default {
  title: 'Generated/BackTop',
  component: portExports.BackTop,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.BackTop {...({} as any)} />;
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
          <portExports.BackTop {...({} as any)}>{slots}</portExports.BackTop>
        </section>
      );
    },
  }),
};
