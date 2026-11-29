import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Empty } from '../../src';

const meta: Meta = {
  title: 'Manual/Empty',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="empty-manual-story">
        <p data-testid="empty-story-marker">Empty manual coverage</p>
        <Empty description="暂无数据" />
      </section>
    ),
  }),
};

export const DefaultEmpty: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="empty-default-story">
        <p>No Data</p>
        <Empty />
      </section>
    ),
  }),
};

export const SimpleDescription: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="empty-simple-story">
        <Empty description="暂无数据" />
      </section>
    ),
  }),
};

export const CustomizedContent: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="empty-customized-story">
        <Empty
          image="https://gw.alipayobjects.com/zos/antfincdn/ZHrcdLPrvN/empty.svg"
          styles={{ image: { height: 60 } }}
          v-slots={{
            description: () => (
              <span>
                Customize <a href="#API">Description</a>
              </span>
            ),
            default: () => <button type="button">Create Now</button>,
          }}
        />
      </section>
    ),
  }),
};
