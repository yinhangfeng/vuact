import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/Anchor',
  component: portExports.Anchor,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Anchor {...({} as any)} />;
    },
  }),
};
