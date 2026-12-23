import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/MobileStepper',
  component: portExports.MobileStepper,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.MobileStepper {...({} as any)} />;
    },
  }),
};
