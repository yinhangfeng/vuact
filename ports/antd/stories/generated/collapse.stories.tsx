import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/Collapse',
  component: portExports.Collapse,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Collapse {...({} as any)} />;
    },
  }),
};
