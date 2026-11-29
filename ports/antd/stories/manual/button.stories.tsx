import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Button } from '../../src';

const meta: Meta = {
  title: 'Manual/Button',
};

export default meta;

type Story = StoryObj;

const rowStyle = {
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: '8px',
} as const;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="button-manual-story">
        <p data-testid="button-story-marker">Button manual coverage</p>
        <Button type="primary">提交订单</Button>
      </section>
    ),
  }),
};

export const Variants: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="button-variants-story">
        <h3>Button basic demo variants</h3>
        <div style={rowStyle}>
          <Button type="primary">Primary Button</Button>
          <Button>Default Button</Button>
          <Button type="dashed">Dashed Button</Button>
          <Button type="text">Text Button</Button>
          <Button type="link">Link Button</Button>
        </div>
      </section>
    ),
  }),
};

export const LoadingState: Story = {
  render: () => ({
    setup: () => {
      const loading = ref(false);
      const enterLoading = () => {
        loading.value = true;
        window.setTimeout(() => {
          loading.value = false;
        }, 800);
      };

      return () => (
        <section data-testid="button-loading-story">
          <h3>Button loading demo</h3>
          <div style={{ display: 'grid', gap: '12px' }}>
            <div style={rowStyle}>
              <Button type="primary" loading>
                Loading
              </Button>
              <Button type="primary" size="small" loading>
                Loading
              </Button>
            </div>
            <div style={rowStyle}>
              <Button
                type="primary"
                loading={loading.value}
                onClick={enterLoading}
              >
                Icon Start
              </Button>
              <Button
                type="primary"
                loading={loading.value}
                iconPlacement="end"
                onClick={enterLoading}
              >
                Icon End
              </Button>
            </div>
          </div>
        </section>
      );
    },
  }),
};

export const BlockButtons: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="button-block-story">
        <h3>Button block demo</h3>
        <div style={{ display: 'grid', gap: '8px', width: '100%' }}>
          <Button type="primary" block>
            Primary
          </Button>
          <Button block>Default</Button>
          <Button type="dashed" block>
            Dashed
          </Button>
          <Button disabled block>
            disabled
          </Button>
          <Button type="text" block>
            text
          </Button>
          <Button type="link" block>
            Link
          </Button>
        </div>
      </section>
    ),
  }),
};
