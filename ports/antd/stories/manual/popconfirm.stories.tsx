import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Popconfirm } from '../../src';

const meta: Meta = {
  title: 'Manual/Popconfirm',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => {
      const open = ref(false);
      const action = ref('idle');

      return () => (
        <section data-testid="popconfirm-basic-story">
          <p data-testid="popconfirm-action-state">{action.value}</p>
          <Popconfirm
            title="Delete the task"
            description="Are you sure to delete this task?"
            open={open.value}
            okText="Yes"
            cancelText="No"
            getPopupContainer={(trigger: HTMLElement) =>
              trigger.parentElement ?? trigger
            }
            onUpdate:open={(nextOpen: boolean) => {
              open.value = nextOpen;
            }}
            onConfirm={() => {
              action.value = 'Click on Yes';
              open.value = false;
            }}
            onCancel={() => {
              action.value = 'Click on No';
              open.value = false;
            }}
          >
            <button type="button">Delete</button>
          </Popconfirm>
        </section>
      );
    },
  }),
};

export const AsyncConfirm: Story = {
  render: () => ({
    setup: () => {
      const open = ref(false);
      const confirmLoading = ref(false);

      return () => (
        <section data-testid="popconfirm-async-story">
          <p data-testid="popconfirm-loading-state">
            {confirmLoading.value ? 'loading' : 'idle'}
          </p>
          <Popconfirm
            title="Title"
            description="Open Popconfirm with async logic"
            open={open.value}
            okButtonProps={{ loading: confirmLoading.value }}
            getPopupContainer={(trigger: HTMLElement) =>
              trigger.parentElement ?? trigger
            }
            onUpdate:open={(nextOpen: boolean) => {
              open.value = nextOpen;
            }}
            onConfirm={() => {
              confirmLoading.value = true;
            }}
            onCancel={() => {
              open.value = false;
            }}
          >
            <button type="button">Open Popconfirm with async logic</button>
          </Popconfirm>
        </section>
      );
    },
  }),
};

export const ConditionalTrigger: Story = {
  render: () => ({
    setup: () => {
      const open = ref(false);
      const condition = ref(true);
      const action = ref('idle');

      const confirm = () => {
        open.value = false;
        action.value = 'Next step.';
      };

      return () => (
        <section data-testid="popconfirm-conditional-story">
          <p data-testid="popconfirm-condition-state">
            {condition.value ? 'direct' : 'confirm'}
          </p>
          <p data-testid="popconfirm-action-state">{action.value}</p>
          <Popconfirm
            title="Delete the task"
            description="Are you sure to delete this task?"
            open={open.value}
            okText="Yes"
            cancelText="No"
            getPopupContainer={(trigger: HTMLElement) =>
              trigger.parentElement ?? trigger
            }
            onUpdate:open={(nextOpen: boolean) => {
              if (!nextOpen) {
                open.value = false;
                return;
              }

              if (condition.value) {
                confirm();
                return;
              }

              open.value = true;
            }}
            onConfirm={confirm}
            onCancel={() => {
              open.value = false;
              action.value = 'Click on cancel.';
            }}
          >
            <button type="button">Delete a task</button>
          </Popconfirm>
        </section>
      );
    },
  }),
};
