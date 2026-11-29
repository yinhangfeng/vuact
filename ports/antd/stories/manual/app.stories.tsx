import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { App } from '../../src';

const meta: Meta = {
  title: 'Manual/App',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="app-manual-story">
        <p data-testid="app-story-marker">App manual coverage</p>
        <App>
          <section>App 上下文内容</section>
        </App>
      </section>
    ),
  }),
};

export const ProviderActions: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="app-provider-actions-story">
        <App
          message={{ maxCount: 1 }}
          notification={{ placement: 'bottomLeft' }}
        >
          <section data-testid="app-provider-config">
            <p>App provider config: notification bottomLeft</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <button class="ant-btn ant-btn-primary" type="button">
                Open message
              </button>
              <button class="ant-btn ant-btn-primary" type="button">
                Open modal
              </button>
              <button class="ant-btn ant-btn-primary" type="button">
                Open notification
              </button>
            </div>
          </section>
        </App>
      </section>
    ),
  }),
};
