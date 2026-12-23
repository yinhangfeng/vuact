import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/Steps',
  component: portExports.Steps,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Steps {...({} as any)} />;
    },
  }),
};
