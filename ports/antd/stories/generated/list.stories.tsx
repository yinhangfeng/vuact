import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/List',
  component: portExports.List,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.List {...({} as any)} />;
    },
  }),
};
