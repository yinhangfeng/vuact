import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/Descriptions',
  component: portExports.Descriptions,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Descriptions {...({} as any)} />;
    },
  }),
};
