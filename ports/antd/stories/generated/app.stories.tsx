import * as portExports from '../../src';

export default {
  title: 'Generated/App',
  component: portExports.App,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.App {...({} as any)} />;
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
          <portExports.App {...({} as any)}>{slots}</portExports.App>
        </section>
      );
    },
  }),
};
