import { ref } from 'vue';
import type { Meta } from '@storybook/vue3-vite';
import * as portExports from '../../src';

const meta: Meta = {
  title: 'Generated/Upload',
  component: portExports.Upload,
};

export default meta;

export const Smoke = {
  render: () => ({
    setup() {
      return () => <portExports.Upload {...({} as any)} />;
    },
  }),
};

export const ModelFileList = {
  render: () => ({
    setup() {
      const value = ref<any>([]);
      return () => {
        const componentProps = {
          fileList: value.value,
        };
        return (
          <section data-testid="model-filelist">
            <button
              data-testid="trigger-model-filelist"
              type="button"
              onClick={() => {
                value.value = [{ uid: '1', name: 'a.txt' }];
              }}
            >
              update fileList
            </button>
            <output data-testid="state-model-filelist">
              {String(value.value)}
            </output>
            <portExports.Upload {...(componentProps as any)} />
          </section>
        );
      };
    },
  }),
};

export const EventOnUpdateFileList = {
  render: () => ({
    setup() {
      const count = ref(0);
      const props = {
        'onUpdate:fileList': (..._args: unknown[]) => {
          count.value += 1;
        },
      };
      return () => (
        <section data-testid="event-onupdate-filelist">
          <button
            data-testid="trigger-event-onupdate-filelist"
            type="button"
            onClick={() => {
              props['onUpdate:fileList']('playwright');
            }}
          >
            trigger onUpdate:fileList
          </button>
          <output data-testid="state-event-onupdate-filelist">
            {String(count.value)}
          </output>
          <portExports.Upload {...(props as any)} />
        </section>
      );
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
          <portExports.Upload {...({} as any)}>{slots}</portExports.Upload>
        </section>
      );
    },
  }),
};

export const NamespaceUploadDragger = {
  render: () => ({
    setup() {
      const namespaceValue = 'Upload.Dragger'
        .split('.')
        .reduce(
          (current, key) => current?.[key],
          portExports as Record<string, any>
        );
      const directValue = (portExports as Record<string, any>)['UploadDragger'];
      return () => (
        <section data-testid="namespace-upload-dragger">
          <output data-testid="state-namespace-upload-dragger">
            {String(namespaceValue === directValue)}
          </output>
          <portExports.Upload {...({} as any)} />
        </section>
      );
    },
  }),
};
