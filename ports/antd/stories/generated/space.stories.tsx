import * as portExports from '../../src';

export default {
  title: 'Generated/Space',
  component: portExports.Space,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Space {...({} as any)} />;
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
          <portExports.Space {...({} as any)}>{slots}</portExports.Space>
        </section>
      );
    },
  }),
};
