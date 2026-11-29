import * as portExports from '../../src';

export default {
  title: 'Generated/Collapse',
  component: portExports.Collapse,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Collapse {...({} as any)} />;
    },
  }),
};
