import * as portExports from '../../src';

export default {
  title: 'Generated/Timeline',
  component: portExports.Timeline,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Timeline {...({} as any)} />;
    },
  }),
};
