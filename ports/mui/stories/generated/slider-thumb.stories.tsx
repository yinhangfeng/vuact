import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/SliderThumb',
  component: portExports.SliderThumb,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.SliderThumb {...({} as any)} />;
    },
  }),
};
