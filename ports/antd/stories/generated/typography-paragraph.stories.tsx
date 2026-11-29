import * as portExports from '../../src';

export default {
  title: 'Generated/TypographyParagraph',
  component: portExports.TypographyParagraph,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.TypographyParagraph {...({} as any)} />;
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
          <portExports.TypographyParagraph {...({} as any)}>
            {slots}
          </portExports.TypographyParagraph>
        </section>
      );
    },
  }),
};
