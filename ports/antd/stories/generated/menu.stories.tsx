import * as portExports from '../../src';

export default {
  title: 'Generated/Menu',
  component: portExports.Menu,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Menu {...({} as any)} />;
    },
  }),
};
