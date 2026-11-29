import * as portExports from '../../src';

export default {
  title: 'Generated/Flex',
  component: portExports.Flex,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Flex {...({} as any)} />;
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
          <portExports.Flex {...({} as any)}>{slots}</portExports.Flex>
        </section>
      );
    },
  }),
};
