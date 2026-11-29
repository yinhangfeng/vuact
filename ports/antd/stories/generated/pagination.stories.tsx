import * as portExports from '../../src';

export default {
  title: 'Generated/Pagination',
  component: portExports.Pagination,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Pagination {...({} as any)} />;
    },
  }),
};
