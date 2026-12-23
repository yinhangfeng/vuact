import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/Avatar',
  component: portExports.Avatar,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Avatar {...({} as any)} />;
    },
  }),
};
