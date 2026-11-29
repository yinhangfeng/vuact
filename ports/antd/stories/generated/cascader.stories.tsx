import * as portExports from '../../src';

export default {
  title: 'Generated/Cascader',
  component: portExports.Cascader,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Cascader {...({} as any)} />;
    },
  }),
};
