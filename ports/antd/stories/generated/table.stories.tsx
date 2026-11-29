import * as portExports from '../../src';

export default {
  title: 'Generated/Table',
  component: portExports.Table,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Table {...({} as any)} />;
    },
  }),
};
