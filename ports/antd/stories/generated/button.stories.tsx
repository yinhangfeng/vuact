import * as portExports from '../../src';

export default {
  title: 'Generated/Button',
  component: portExports.Button,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Button {...({} as any)} />;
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
          <portExports.Button {...({} as any)}>{slots}</portExports.Button>
        </section>
      );
    },
  }),
};
