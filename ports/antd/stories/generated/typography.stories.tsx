import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/Typography',
  component: portExports.Typography,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Typography {...({} as any)} />;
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
          <portExports.Typography {...({} as any)}>
            {slots}
          </portExports.Typography>
        </section>
      );
    },
  }),
};

export const NamespaceTypographyTitle = {
  render: () => ({
    setup() {
      const namespaceValue = 'Typography.Title'
        .split('.')
        .reduce(
          (current, key) => current?.[key],
          portExports as Record<string, any>
        );
      const directValue = (portExports as Record<string, any>)[
        'TypographyTitle'
      ];
      return () => (
        <section data-testid="namespace-typography-title">
          <output data-testid="state-namespace-typography-title">
            {String(namespaceValue === directValue)}
          </output>
          <portExports.Typography {...({} as any)} />
        </section>
      );
    },
  }),
};

export const NamespaceTypographyParagraph = {
  render: () => ({
    setup() {
      const namespaceValue = 'Typography.Paragraph'
        .split('.')
        .reduce(
          (current, key) => current?.[key],
          portExports as Record<string, any>
        );
      const directValue = (portExports as Record<string, any>)[
        'TypographyParagraph'
      ];
      return () => (
        <section data-testid="namespace-typography-paragraph">
          <output data-testid="state-namespace-typography-paragraph">
            {String(namespaceValue === directValue)}
          </output>
          <portExports.Typography {...({} as any)} />
        </section>
      );
    },
  }),
};

export const NamespaceTypographyText = {
  render: () => ({
    setup() {
      const namespaceValue = 'Typography.Text'
        .split('.')
        .reduce(
          (current, key) => current?.[key],
          portExports as Record<string, any>
        );
      const directValue = (portExports as Record<string, any>)[
        'TypographyText'
      ];
      return () => (
        <section data-testid="namespace-typography-text">
          <output data-testid="state-namespace-typography-text">
            {String(namespaceValue === directValue)}
          </output>
          <portExports.Typography {...({} as any)} />
        </section>
      );
    },
  }),
};

export const NamespaceTypographyLink = {
  render: () => ({
    setup() {
      const namespaceValue = 'Typography.Link'
        .split('.')
        .reduce(
          (current, key) => current?.[key],
          portExports as Record<string, any>
        );
      const directValue = (portExports as Record<string, any>)[
        'TypographyLink'
      ];
      return () => (
        <section data-testid="namespace-typography-link">
          <output data-testid="state-namespace-typography-link">
            {String(namespaceValue === directValue)}
          </output>
          <portExports.Typography {...({} as any)} />
        </section>
      );
    },
  }),
};
