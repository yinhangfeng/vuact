import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Alert } from '../../src';

const meta: Meta = {
  title: 'Manual/Alert',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="alert-manual-story">
        <p data-testid="alert-story-marker">Alert manual coverage</p>
        <Alert
          type="success"
          title="保存成功"
          description="静态提示用于校验内容渲染"
        />
      </section>
    ),
  }),
};

export const SuccessAndDescription: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="alert-success-description-story">
        <Alert title="Success Text" type="success" />
        <br />
        <Alert
          title="Success Text"
          description="Success Description Success Description Success Description"
          type="success"
        />
      </section>
    ),
  }),
};

export const ActionList: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="alert-action-story">
        <Alert title="Success Tips" type="success" showIcon closable>
          {{
            action: () => (
              <button class="ant-btn ant-btn-text ant-btn-sm" type="button">
                UNDO
              </button>
            ),
          }}
        </Alert>
        <br />
        <Alert
          title="Error Text"
          showIcon
          description="Error Description Error Description Error Description Error Description"
          type="error"
        >
          {{
            action: () => (
              <button
                class="ant-btn ant-btn-sm ant-btn-dangerous"
                type="button"
              >
                Detail
              </button>
            ),
          }}
        </Alert>
        <br />
        <Alert title="Warning Text" type="warning" closable>
          {{
            action: () => (
              <button class="ant-btn ant-btn-text ant-btn-sm" type="button">
                Done
              </button>
            ),
          }}
        </Alert>
        <br />
        <Alert
          title="Info Text"
          description="Info Description Info Description Info Description Info Description"
          type="info"
          closable
        >
          {{
            action: () => (
              <div style={{ display: 'grid', gap: '4px' }}>
                <button
                  class="ant-btn ant-btn-primary ant-btn-sm"
                  type="button"
                >
                  Accept
                </button>
                <button
                  class="ant-btn ant-btn-dangerous ant-btn-sm"
                  type="button"
                >
                  Decline
                </button>
              </div>
            ),
          }}
        </Alert>
      </section>
    ),
  }),
};
