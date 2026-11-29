import * as portExports from '../../src';

export default {
  title: 'Generated/Badge',
  component: portExports.Badge,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Badge {...({} as any)} />;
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
          <portExports.Badge {...({} as any)}>{slots}</portExports.Badge>
        </section>
      );
    },
  }),
};
