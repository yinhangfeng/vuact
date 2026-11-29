import * as portExports from '../../src';

export default {
  title: 'Generated/Skeleton',
  component: portExports.Skeleton,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Skeleton {...({} as any)} />;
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
          <portExports.Skeleton {...({} as any)}>{slots}</portExports.Skeleton>
        </section>
      );
    },
  }),
};
