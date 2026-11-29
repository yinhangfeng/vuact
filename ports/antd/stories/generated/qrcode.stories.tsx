import * as portExports from '../../src';

export default {
  title: 'Generated/QRCode',
  component: portExports.QRCode,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.QRCode {...({} as any)} />;
    },
  }),
};
