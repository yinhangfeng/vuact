import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/TableBody',
  component: portExports.TableBody,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.TableBody);
    },
  }),
};
