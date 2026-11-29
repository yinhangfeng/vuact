import * as portExports from '../../src';

export default {
  title: 'Generated/Statistic',
  component: portExports.Statistic,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Statistic {...({} as any)} />;
    },
  }),
};
