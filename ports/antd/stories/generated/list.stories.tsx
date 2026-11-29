import * as portExports from '../../src';

export default {
  title: 'Generated/List',
  component: portExports.List,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.List {...({} as any)} />;
    },
  }),
};
