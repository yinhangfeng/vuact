import { h, ref } from 'vue';
import * as portExports from '../../src';

export default {
  title: 'Generated/Upload',
  component: portExports.Upload,
};

export const Smoke = {
  render: () => ({
    setup() {
      return () => h(portExports.Upload);
    },
  }),
};

export const ModelFileList = {
  render: () => ({
    setup() {
      const value = ref('before:fileList');
      return () =>
        h('section', { 'data-testid': 'model-filelist' }, [
          h(
            'button',
            {
              'data-testid': 'trigger-model-filelist',
              onClick: () => {
                value.value = 'after:fileList';
              },
            },
            'update fileList'
          ),
          h('output', { 'data-testid': 'state-model-filelist' }, value.value),
          h(portExports.Upload, {
            fileList: value.value,
          }),
        ]);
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
      return () =>
        h('section', { 'data-testid': 'event-onupdate-filelist' }, [
          h(
            'button',
            {
              'data-testid': 'trigger-event-onupdate-filelist',
              onClick: () => {
                props['onUpdate:fileList']('playwright');
              },
            },
            'trigger onUpdate:fileList'
          ),
          h(
            'output',
            { 'data-testid': 'state-event-onupdate-filelist' },
            String(count.value)
          ),
          h(portExports.Upload, props),
        ]);
    },
  }),
};
