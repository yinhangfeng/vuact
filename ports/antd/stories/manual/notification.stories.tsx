import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Button, notification } from '../../src';

const meta: Meta = {
  title: 'Manual/Notification',
};

export default meta;

type Story = StoryObj;

// Basic 复刻 upstream demo/basic.tsx
export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="notification-manual-story">
        <Button
          type="primary"
          onClick={() => {
            notification.open({
              title: 'Notification Title',
              description:
                'This is the content of the notification. This is the content of the notification.',
            });
          }}
        >
          Open the notification box
        </Button>
      </section>
    ),
  }),
};

export const Types: Story = {
  render: () => ({
    setup: () => () => (
      <section
        data-testid="notification-types-story"
        style={{ display: 'flex', gap: '8px' }}
      >
        <Button
          onClick={() =>
            notification.success({
              title: 'Success',
              description: 'Operation completed.',
            })
          }
        >
          Success
        </Button>
        <Button
          onClick={() =>
            notification.warning({
              title: 'Warning',
              description: 'Please check the form.',
            })
          }
        >
          Warning
        </Button>
      </section>
    ),
  }),
};
