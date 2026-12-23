import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/Listy',
  component: portExports.Listy,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Listy {...({} as any)} />;
    },
  }),
};
