import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/ColorPicker',
  component: portExports.ColorPicker,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.ColorPicker {...({} as any)} />;
    },
  }),
};
