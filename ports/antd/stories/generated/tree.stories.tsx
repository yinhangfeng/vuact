import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/Tree',
  component: portExports.Tree,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Tree {...({} as any)} />;
    },
  }),
};
