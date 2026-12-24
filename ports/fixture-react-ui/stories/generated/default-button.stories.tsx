import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/DefaultButton',
  component: portExports.DefaultButton,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.DefaultButton {...({} as any)} />;
    },
  }),
};
