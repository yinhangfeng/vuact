import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ImageList, ImageListItem, Box } from '../../src';

const meta: Meta = {
  title: 'Manual/ImageListItem',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-image-list-item-story">
        <ImageList sx={{ width: 160, height: 100 }}>
          <ImageListItem>
            <Box sx={{ height: 100, bgcolor: 'primary.light' }} />
          </ImageListItem>
        </ImageList>
      </section>
    ),
  }),
};
