import * as portExports from '../../src';

export default {
  title: 'Generated/Descriptions',
  component: portExports.Descriptions,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Descriptions {...({} as any)} />;
    },
  }),
};
