import * as portExports from '../../src';

export default {
  title: 'Generated/Steps',
  component: portExports.Steps,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Steps {...({} as any)} />;
    },
  }),
};
