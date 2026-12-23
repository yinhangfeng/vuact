import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/Cascader',
  component: portExports.Cascader,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Cascader {...({} as any)} />;
    },
  }),
};
