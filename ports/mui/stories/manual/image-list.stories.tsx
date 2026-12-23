import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ImageList, ImageListItem, Box } from '../../src';

const meta: Meta = {
  title: 'Manual/ImageList',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-image-list-story">
        <ImageList sx={{ width: 300, height: 120 }} cols={3}>
          <ImageListItem>
            <Box sx={{ height: 100, bgcolor: 'primary.light' }} />
          </ImageListItem>
          <ImageListItem>
            <Box sx={{ height: 100, bgcolor: 'secondary.light' }} />
          </ImageListItem>
          <ImageListItem>
            <Box sx={{ height: 100, bgcolor: 'success.light' }} />
          </ImageListItem>
        </ImageList>
      </section>
    ),
  }),
};
