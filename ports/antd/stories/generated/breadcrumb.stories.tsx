import * as portExports from '../../src';

export default {
  title: 'Generated/Breadcrumb',
  component: portExports.Breadcrumb,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Breadcrumb {...({} as any)} />;
    },
  }),
};
