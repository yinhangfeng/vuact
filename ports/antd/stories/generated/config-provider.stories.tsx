import * as portExports from '../../src';

export default {
  title: 'Generated/ConfigProvider',
  component: portExports.ConfigProvider,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.ConfigProvider {...({} as any)} />;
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
          <portExports.ConfigProvider {...({} as any)}>
            {slots}
          </portExports.ConfigProvider>
        </section>
      );
    },
  }),
};
