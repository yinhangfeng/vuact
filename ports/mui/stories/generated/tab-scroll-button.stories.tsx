import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/TabScrollButton',
  component: portExports.TabScrollButton,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.TabScrollButton {...({} as any)} />;
    },
  }),
};
