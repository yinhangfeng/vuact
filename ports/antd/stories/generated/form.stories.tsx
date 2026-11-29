import * as portExports from '../../src';

export default {
  title: 'Generated/Form',
  component: portExports.Form,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Form {...({} as any)} />;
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
          <portExports.Form {...({} as any)}>{slots}</portExports.Form>
        </section>
      );
    },
  }),
};
