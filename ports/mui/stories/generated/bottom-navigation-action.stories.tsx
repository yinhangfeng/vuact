import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/BottomNavigationAction',
  component: portExports.BottomNavigationAction,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.BottomNavigationAction {...({} as any)} />;
    },
  }),
};
