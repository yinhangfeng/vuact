import * as portExports from '../../src';

export default {
  title: 'Generated/Result',
  component: portExports.Result,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Result {...({} as any)} />;
    },
  }),
};

export const SlotExtra = {
  render: () => ({
    setup() {
      const slots = {
        extra: () => (
          <span data-testid="state-slot-extra-slot">slot:extra</span>
        ),
      };
      return () => (
        <section data-testid="slot-extra">
          <output data-testid="state-slot-extra">slot:extra</output>
          <portExports.Result {...({} as any)}>{slots}</portExports.Result>
        </section>
      );
    },
  }),
};
