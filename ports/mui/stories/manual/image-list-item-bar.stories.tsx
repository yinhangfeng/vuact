import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ImageList, ImageListItem, ImageListItemBar, Box } from '../../src';

const meta: Meta = {
  title: 'Manual/ImageListItemBar',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="mui-image-list-item-bar-story">
        <ImageList sx={{ width: 200, height: 120 }}>
          <ImageListItem>
            <Box sx={{ height: 120, bgcolor: 'grey.400' }} />
            <ImageListItemBar title="Title" subtitle="Subtitle" />
          </ImageListItem>
        </ImageList>
      </section>
    ),
  }),
};
