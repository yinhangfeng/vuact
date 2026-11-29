import * as portExports from '../../src';

export default {
  title: 'Generated/ColorPicker',
  component: portExports.ColorPicker,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.ColorPicker {...({} as any)} />;
    },
  }),
};
