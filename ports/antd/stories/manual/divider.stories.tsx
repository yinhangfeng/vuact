import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Divider } from '../../src';

const meta: Meta = {
  title: 'Manual/Divider',
};

export default meta;

type Story = StoryObj;

const paragraph =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed nonne merninisti licere mihi ista probare, quae sunt a te dicta? Refert tamen, quo modo.';

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="divider-manual-story">
        <p data-testid="divider-story-marker">Divider manual coverage</p>
        <Divider>分组标题</Divider>
      </section>
    ),
  }),
};

export const HorizontalSeparators: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="divider-horizontal-story">
        <p>{paragraph}</p>
        <Divider />
        <p>{paragraph}</p>
        <Divider dashed />
        <p>{paragraph}</p>
      </section>
    ),
  }),
};

export const SizeVariants: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="divider-size-story">
        <p>small</p>
        <p>{paragraph}</p>
        <Divider size="small" />
        <p>medium</p>
        <p>{paragraph}</p>
        <Divider size="medium" />
        <p>large</p>
        <p>{paragraph}</p>
        <Divider size="large" />
      </section>
    ),
  }),
};

export const CustomizedStyle: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="divider-custom-style-story">
        <Divider style={{ borderWidth: '2px', borderColor: '#7cb305' }} />
        <Divider dashed style={{ borderColor: '#7cb305' }} />
        <Divider dashed style={{ borderColor: '#7cb305' }}>
          Text
        </Divider>
        <p>vertical</p>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            minHeight: '60px',
          }}
        >
          <span>Left</span>
          <Divider
            vertical
            style={{ height: '60px', borderColor: '#7cb305' }}
          />
          <span>Right</span>
        </div>
      </section>
    ),
  }),
};
