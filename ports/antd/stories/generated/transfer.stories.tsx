import * as portExports from '../../src';

export default {
  title: 'Generated/Transfer',
  component: portExports.Transfer,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Transfer {...({} as any)} />;
    },
  }),
};
