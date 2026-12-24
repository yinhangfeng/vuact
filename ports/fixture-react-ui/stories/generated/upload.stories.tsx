import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/Upload',
  component: portExports.Upload,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Upload {...({} as any)} />;
    },
  }),
};
