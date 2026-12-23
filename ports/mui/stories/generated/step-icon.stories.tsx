import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/StepIcon',
  component: portExports.StepIcon,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.StepIcon {...({} as any)} />;
    },
  }),
};
