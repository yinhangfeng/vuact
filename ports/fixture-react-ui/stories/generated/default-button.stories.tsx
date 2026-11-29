import * as portExports from '../../src';

export default {
  title: 'Generated/DefaultButton',
  component: portExports.DefaultButton,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.DefaultButton {...({} as any)} />;
    },
  }),
};
