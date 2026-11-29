import * as portExports from '../../src';

export default {
  title: 'Generated/Anchor',
  component: portExports.Anchor,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Anchor {...({} as any)} />;
    },
  }),
};
