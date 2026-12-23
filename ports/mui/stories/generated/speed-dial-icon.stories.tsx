import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/SpeedDialIcon',
  component: portExports.SpeedDialIcon,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.SpeedDialIcon {...({} as any)} />;
    },
  }),
};
