// @ts-nocheck
import { createElement } from 'react';
import { Upload as ReactUpload } from 'antd';
import { r2v } from 'vuact';
import { h, ref } from 'vue';
import { Upload } from '../../src';

const meta = {
  title: 'Manual/Upload',
};

export default meta;

// Dragger 子组件未单独 port，使用 r2v 现场包装以便在 Vue template 中使用
const Dragger = r2v(ReactUpload.Dragger);

// Basic 复刻 upstream demo/basic.tsx：单击上传按钮 + action endpoint
export const Basic = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'upload-basic-story' }, [
        h(Upload, {
          name: 'file',
          action: 'https://660d2bd96ddfa2943b33731c.mockapi.io/api/upload',
          headers: { authorization: 'authorization-text' },
          children: createElement(
            'button',
            {
              type: 'button',
              className: 'ant-btn ant-btn-default',
              style: { padding: '4px 15px' },
            },
            createElement(
              'span',
              {
                className: 'anticon',
                'aria-label': 'upload',
                style: { marginInlineEnd: 8 },
              },
              createElement(
                'svg',
                {
                  width: 16,
                  height: 16,
                  viewBox: '0 0 1024 1024',
                  fill: 'currentColor',
                },
                createElement('path', {
                  d: 'M400 317.7h73.9V656c0 4.4 3.6 8 8 8h60.2c4.4 0 8-3.6 8-8V317.7H624c6.7 0 10.4-7.7 6.3-12.9L518.3 163a8 8 0 00-12.6 0l-112 141.7c-4.1 5.3-.4 13 6.3 13zM878 626h-60c-4.4 0-8 3.6-8 8v154H214V634c0-4.4-3.6-8-8-8h-60c-4.4 0-8 3.6-8 8v198c0 17.7 14.3 32 32 32h684c17.7 0 32-14.3 32-32V634c0-4.4-3.6-8-8-8z',
                })
              )
            ),
            createElement('span', null, 'Click to Upload')
          ),
        }),
      ]),
  }),
};

// DefaultFileList 复刻 upstream demo/defaultFileList.tsx：三种状态的文件列表
export const DefaultFileList = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'upload-default-file-list-story' }, [
        h(Upload, {
          action: 'https://660d2bd96ddfa2943b33731c.mockapi.io/api/upload',
          defaultFileList: [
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
          ],
          children: createElement(
            'button',
            {
              type: 'button',
              className: 'ant-btn ant-btn-default',
              style: { padding: '4px 15px' },
            },
            'Upload'
          ),
        }),
      ]),
  }),
};

// Drag 复刻 upstream demo/drag.tsx：Dragger 拖拽上传区域
export const Drag = {
  render: () => ({
    setup: () => {
      const fileCount = ref(0);

      return () =>
        h('section', { 'data-testid': 'upload-drag-story' }, [
          h(
            'p',
            { 'data-testid': 'upload-drag-state' },
            `fileCount: ${fileCount.value}`
          ),
          h(Dragger, {
            name: 'file',
            multiple: true,
            action: 'https://660d2bd96ddfa2943b33731c.mockapi.io/api/upload',
            onChange: (info) => {
              fileCount.value = info?.fileList?.length ?? 0;
            },
            children: createElement(
              'div',
              null,
              createElement(
                'p',
                { className: 'ant-upload-drag-icon' },
                createElement(
                  'svg',
                  {
                    width: 48,
                    height: 48,
                    viewBox: '0 0 1024 1024',
                    fill: 'currentColor',
                  },
                  createElement('path', {
                    d: 'M885.2 446.3l-.2-.8-112.2-285.1c-5-16.1-19.9-27.2-36.8-27.2H281.2c-17 0-32.1 11.3-36.9 27.6L139.4 443l-.3.7-.2.8c-1.3 4.9-1.7 9.9-1 14.8-.1 1.6-.2 3.2-.2 4.8V830a60.9 60.9 0 0 0 60.8 60.8h627.2c33.5 0 60.8-27.3 60.9-60.8V464.1c0-1.3 0-2.6-.1-3.7.4-4.9 0-9.6-1.3-14.1z',
                  })
                )
              ),
              createElement(
                'p',
                { className: 'ant-upload-text' },
                'Click or drag file to this area to upload'
              ),
              createElement(
                'p',
                { className: 'ant-upload-hint' },
                'Support for a single or bulk upload.'
              )
            ),
          }),
        ]);
    },
  }),
};
