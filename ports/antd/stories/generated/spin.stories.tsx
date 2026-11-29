import * as portExports from '../../src';

export default {
  title: 'Generated/Spin',
  component: portExports.Spin,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Spin {...({} as any)} />;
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
          <portExports.Spin {...({} as any)}>{slots}</portExports.Spin>
        </section>
      );
    },
  }),
};
