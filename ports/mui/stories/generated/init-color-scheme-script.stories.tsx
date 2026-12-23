import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/InitColorSchemeScript',
  component: portExports.InitColorSchemeScript,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.InitColorSchemeScript {...({} as any)} />;
    },
  }),
};
