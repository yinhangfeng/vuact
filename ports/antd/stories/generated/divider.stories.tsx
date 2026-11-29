import * as portExports from '../../src';

export default {
  title: 'Generated/Divider',
  component: portExports.Divider,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Divider {...({} as any)} />;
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
          <portExports.Divider {...({} as any)}>{slots}</portExports.Divider>
        </section>
      );
    },
  }),
};
