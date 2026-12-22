import { createElement } from 'react';
import { h } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Accordion',
  component: portExports.Accordion,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () =>
        h(portExports.Accordion, {
          children: createElement('div', null, 'content'),
        });
    },
  }),
};
