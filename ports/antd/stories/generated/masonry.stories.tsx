import * as portExports from '../../src';

export default {
  title: 'Generated/Masonry',
  component: portExports.Masonry,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Masonry {...({} as any)} />;
    },
  }),
};
