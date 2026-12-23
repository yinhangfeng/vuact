import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/QRCode',
  component: portExports.QRCode,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.QRCode {...({} as any)} />;
    },
  }),
};
