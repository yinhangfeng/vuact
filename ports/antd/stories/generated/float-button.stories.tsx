import * as portExports from '../../src';

export default {
  title: 'Generated/FloatButton',
  component: portExports.FloatButton,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.FloatButton {...({} as any)} />;
    },
  }),
};

export const SlotIcon = {
  render: () => ({
    setup() {
      const slots = {
        icon: () => <span data-testid="state-slot-icon-slot">slot:icon</span>,
      };
      return () => (
        <section data-testid="slot-icon">
          <output data-testid="state-slot-icon">slot:icon</output>
          <portExports.FloatButton {...({} as any)}>
            {slots}
          </portExports.FloatButton>
        </section>
      );
    },
  }),
};
