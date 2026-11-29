import * as portExports from '../../src';

export default {
  title: 'Generated/UploadDragger',
  component: portExports.UploadDragger,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.UploadDragger {...({} as any)} />;
    },
  }),
};

export const SlotDefault = {
  render: () => ({
    setup() {
      const slots = {
        default: () => (
          <span data-testid="state-slot-default-slot">slot:default</span>
        ),
      };
      return () => (
        <section data-testid="slot-default">
          <output data-testid="state-slot-default">slot:default</output>
          <portExports.UploadDragger {...({} as any)}>
            {slots}
          </portExports.UploadDragger>
        </section>
      );
    },
  }),
};
