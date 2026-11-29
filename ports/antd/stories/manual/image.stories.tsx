import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Button, Image } from '../../src';

const meta: Meta = {
  title: 'Manual/Image',
};

export default meta;

type Story = StoryObj;

const basicImage =
  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="120"%3E%3Crect width="200" height="120" fill="%231677ff"/%3E%3Ctext x="32" y="68" fill="white" font-size="20"%3EBasic%20Image%3C/text%3E%3C/svg%3E';
const previewImage =
  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="120"%3E%3Crect width="200" height="120" fill="%2391caff"/%3E%3Ctext x="18" y="68" fill="%23003366" font-size="18"%3EPreview%20Image%3C/text%3E%3C/svg%3E';

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="image-manual-story">
        <p data-testid="image-story-marker">Image manual coverage</p>
        <Image width={96} src={basicImage} alt="示例图片" />
      </section>
    ),
  }),
};

export const PreviewControlled: Story = {
  render: () => ({
    setup: () => {
      const open = ref(false);

      return () => (
        <section data-testid="image-preview-story">
          <p data-testid="image-preview-state">
            {open.value ? 'open' : 'closed'}
          </p>
          <div style={{ marginBottom: '12px' }}>
            <label style={{ marginRight: '8px' }}>scaleStep: 0.5</label>
            <Button
              type="primary"
              onClick={() => {
                open.value = true;
              }}
            >
              show image preview
            </Button>
          </div>
          <Image
            width={200}
            style={{ display: 'none' }}
            alt="basic image"
            src={basicImage}
            preview={{
              open: open.value,
              scaleStep: 0.5,
              src: previewImage,
              onOpenChange: (value: boolean) => {
                open.value = value;
              },
            }}
          />
        </section>
      );
    },
  }),
};

export const CoverPlacements: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="image-cover-story">
        <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
          <Image
            width={96}
            alt="cover-center"
            src={basicImage}
            preview={{
              cover: {
                coverNode: 'center',
                placement: 'center',
              },
            }}
          />
          <Image
            width={96}
            alt="cover-top"
            src={basicImage}
            preview={{
              cover: {
                coverNode: 'top',
                placement: 'top',
              },
            }}
          />
          <Image
            width={96}
            alt="cover-bottom"
            src={basicImage}
            preview={{
              cover: {
                coverNode: 'bottom',
                placement: 'bottom',
              },
            }}
          />
        </div>
      </section>
    ),
  }),
};
