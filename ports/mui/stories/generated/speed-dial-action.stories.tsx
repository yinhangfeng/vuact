import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/SpeedDialAction',
  component: portExports.SpeedDialAction,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.SpeedDialAction {...({} as any)} />;
    },
  }),
};
