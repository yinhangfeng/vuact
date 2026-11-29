import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Link',
  component: portExports.Link,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Link);
    },
  }),
};
