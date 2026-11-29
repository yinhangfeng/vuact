import * as portExports from '../../src';

export default {
  title: 'Generated/Upload',
  component: portExports.Upload,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Upload {...({} as any)} />;
    },
  }),
};
