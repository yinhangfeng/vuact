import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/CssBaseline',
  component: portExports.CssBaseline,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.CssBaseline {...({} as any)} />;
    },
  }),
};
