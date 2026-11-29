import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Upload, UploadDragger } from '../../src';

const meta: Meta = {
  title: 'Manual/Upload',
};

export default meta;

type Story = StoryObj;

const uploadAction = 'https://660d2bd96ddfa2943b33731c.mockapi.io/api/upload';

const UploadIcon = () => (
  <span class="anticon" aria-label="upload" style={{ marginInlineEnd: '8px' }}>
    <svg width="16" height="16" viewBox="0 0 1024 1024" fill="currentColor">
      <path d="M400 317.7h73.9V656c0 4.4 3.6 8 8 8h60.2c4.4 0 8-3.6 8-8V317.7H624c6.7 0 10.4-7.7 6.3-12.9L518.3 163a8 8 0 00-12.6 0l-112 141.7c-4.1 5.3-.4 13 6.3 13zM878 626h-60c-4.4 0-8 3.6-8 8v154H214V634c0-4.4-3.6-8-8-8h-60c-4.4 0-8 3.6-8 8v198c0 17.7 14.3 32 32 32h684c17.7 0 32-14.3 32-32V634c0-4.4-3.6-8-8-8z" />
    </svg>
  </span>
);

const InboxIcon = () => (
  <svg width="48" height="48" viewBox="0 0 1024 1024" fill="currentColor">
    <path d="M885.2 446.3l-.2-.8-112.2-285.1c-5-16.1-19.9-27.2-36.8-27.2H281.2c-17 0-32.1 11.3-36.9 27.6L139.4 443l-.3.7-.2.8c-1.3 4.9-1.7 9.9-1 14.8-.1 1.6-.2 3.2-.2 4.8V830a60.9 60.9 0 0 0 60.8 60.8h627.2c33.5 0 60.8-27.3 60.9-60.8V464.1c0-1.3 0-2.6-.1-3.7.4-4.9 0-9.6-1.3-14.1z" />
  </svg>
);

// Basic 复刻 upstream demo/basic.tsx：单击上传按钮 + action endpoint
export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="upload-basic-story">
        <Upload
          name="file"
          action={uploadAction}
          headers={{ authorization: 'authorization-text' }}
        >
          <button
            type="button"
            class="ant-btn ant-btn-default"
            style={{ padding: '4px 15px' }}
          >
            <UploadIcon />
            <span>Click to Upload</span>
          </button>
        </Upload>
      </section>
    ),
  }),
};

// DefaultFileList 复刻 upstream demo/defaultFileList.tsx：三种状态的文件列表
export const DefaultFileList: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="upload-default-file-list-story">
        <Upload
          action={uploadAction}
          defaultFileList={[
            {
              uid: '1',
              name: 'xxx.png',
              status: 'uploading',
              url: 'http://www.baidu.com/xxx.png',
              percent: 33,
            },
            {
              uid: '2',
              name: 'yyy.png',
              status: 'done',
              url: 'http://www.baidu.com/yyy.png',
            },
            {
              uid: '3',
              name: 'zzz.png',
              status: 'error',
              response: 'Server Error 500',
              url: 'http://www.baidu.com/zzz.png',
            },
          ]}
        >
          <button
            type="button"
            class="ant-btn ant-btn-default"
            style={{ padding: '4px 15px' }}
          >
            Upload
          </button>
        </Upload>
      </section>
    ),
  }),
};

// Drag 复刻 upstream demo/drag.tsx：Dragger 拖拽上传区域
export const Drag: Story = {
  render: () => ({
    setup: () => {
      const fileCount = ref(0);

      return () => (
        <section data-testid="upload-drag-story">
          <p data-testid="upload-drag-state">fileCount: {fileCount.value}</p>
          <UploadDragger
            name="file"
            multiple
            action={uploadAction}
            onChange={(info: { fileList?: unknown[] }) => {
              fileCount.value = info?.fileList?.length ?? 0;
            }}
          >
            <div>
              <p class="ant-upload-drag-icon">
                <InboxIcon />
              </p>
              <p class="ant-upload-text">
                Click or drag file to this area to upload
              </p>
              <p class="ant-upload-hint">
                Support for a single or bulk upload.
              </p>
            </div>
          </UploadDragger>
        </section>
      );
    },
  }),
};
