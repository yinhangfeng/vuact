// @ts-nocheck
import { createElement } from 'react';
import { h, ref } from 'vue';
import { Button, Image } from '../../src';

const meta = {
  title: 'Manual/Image',
};

export default meta;

const basicImage =
  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="120"%3E%3Crect width="200" height="120" fill="%231677ff"/%3E%3Ctext x="32" y="68" fill="white" font-size="20"%3EBasic%20Image%3C/text%3E%3C/svg%3E';
const previewImage =
  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="120"%3E%3Crect width="200" height="120" fill="%2391caff"/%3E%3Ctext x="18" y="68" fill="%23003366" font-size="18"%3EPreview%20Image%3C/text%3E%3C/svg%3E';

const coverNode = (text) =>
  createElement(
    'span',
    {
      style: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
      },
    },
    text
  );

export const Basic = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'image-manual-story' }, [
        h(
          'p',
          { 'data-testid': 'image-story-marker' },
          'Image manual coverage'
        ),
        h(Image, {
          width: 96,
          src: basicImage,
          alt: '示例图片',
        }),
      ]),
  }),
};

export const PreviewControlled = {
  render: () => ({
    setup: () => {
      const open = ref(false);

      return () =>
        h('section', { 'data-testid': 'image-preview-story' }, [
          h(
            'p',
            { 'data-testid': 'image-preview-state' },
            open.value ? 'open' : 'closed'
          ),
          h('div', { style: { marginBottom: '12px' } }, [
            h('label', { style: { marginRight: '8px' } }, 'scaleStep: 0.5'),
            h(Button, {
              type: 'primary',
              onClick: () => {
                open.value = true;
              },
              children: 'show image preview',
            }),
          ]),
          h(Image, {
            width: 200,
            style: { display: 'none' },
            alt: 'basic image',
            src: basicImage,
            preview: {
              open: open.value,
              scaleStep: 0.5,
              src: previewImage,
              onOpenChange: (value) => {
                open.value = value;
              },
            },
          }),
        ]);
    },
  }),
};

export const CoverPlacements = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'image-cover-story' }, [
        h(
          'div',
          { style: { display: 'flex', gap: '16px', alignItems: 'flex-start' } },
          [
            h(Image, {
              width: 96,
              alt: 'cover-center',
              src: basicImage,
              preview: {
                cover: {
                  coverNode: coverNode('center'),
                  placement: 'center',
                },
              },
            }),
            h(Image, {
              width: 96,
              alt: 'cover-top',
              src: basicImage,
              preview: {
                cover: {
                  coverNode: coverNode('top'),
                  placement: 'top',
                },
              },
            }),
            h(Image, {
              width: 96,
              alt: 'cover-bottom',
              src: basicImage,
              preview: {
                cover: {
                  coverNode: coverNode('bottom'),
                  placement: 'bottom',
                },
              },
            }),
          ]
        ),
      ]),
  }),
};
