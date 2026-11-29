import * as portExports from '../../src';

export default {
  title: 'Generated/TypographyText',
  component: portExports.TypographyText,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.TypographyText {...({} as any)} />;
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
          <portExports.TypographyText {...({} as any)}>
            {slots}
          </portExports.TypographyText>
        </section>
      );
    },
  }),
};
