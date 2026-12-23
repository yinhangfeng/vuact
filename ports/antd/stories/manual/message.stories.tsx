import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Button, message } from '../../src';

const meta: Meta = {
  title: 'Manual/Message',
};

export default meta;

type Story = StoryObj;

// Info 复刻 upstream demo/info.tsx
export const Info: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="message-info-story">
        <Button
          type="primary"
          onClick={() => {
            message.info('This is a normal message');
          }}
        >
          Static Method
        </Button>
      </section>
    ),
  }),
};

export const SuccessAndError: Story = {
  render: () => ({
    setup: () => () => (
      <section
        data-testid="message-type-story"
        style={{ display: 'flex', gap: '8px' }}
      >
        <Button onClick={() => message.success('This is a success message')}>
          Success
        </Button>
        <Button
          danger
          onClick={() => message.error('This is an error message')}
        >
          Error
        </Button>
      </section>
    ),
  }),
};
