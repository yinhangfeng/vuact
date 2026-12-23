import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/Timeline',
  component: portExports.Timeline,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Timeline {...({} as any)} />;
    },
  }),
};
