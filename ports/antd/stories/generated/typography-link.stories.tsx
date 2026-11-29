import * as portExports from '../../src';

export default {
  title: 'Generated/TypographyLink',
  component: portExports.TypographyLink,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.TypographyLink {...({} as any)} />;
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
          <portExports.TypographyLink {...({} as any)}>
            {slots}
          </portExports.TypographyLink>
        </section>
      );
    },
  }),
};
