import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/TextareaAutosize',
  component: portExports.TextareaAutosize,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.TextareaAutosize {...({} as any)} />;
    },
  }),
};
