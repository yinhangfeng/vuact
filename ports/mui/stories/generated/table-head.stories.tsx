import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/TableHead',
  component: portExports.TableHead,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.TableHead);
    },
  }),
};
