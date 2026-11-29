import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Modal } from '../../src';

const meta: Meta = {
  title: 'Manual/Modal',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => {
      const open = ref(false);

      return () => (
        <section data-testid="modal-basic-story">
          <p data-testid="modal-open-state">{open.value ? 'open' : 'closed'}</p>
          <button
            type="button"
            onClick={() => {
              open.value = true;
            }}
          >
            Open Modal
          </button>
          <Modal
            title="Basic Modal"
            open={open.value}
            getContainer={false}
            closable={{ 'aria-label': 'Custom Close Button' }}
            onUpdate:open={(nextOpen: boolean) => {
              open.value = nextOpen;
            }}
            onOk={() => {
              open.value = false;
            }}
          >
            <p>Some contents...</p>
            <p>Some contents...</p>
            <p>Some contents...</p>
          </Modal>
        </section>
      );
    },
  }),
};

export const AsyncLoading: Story = {
  render: () => ({
    setup: () => {
      const open = ref(false);
      const confirmLoading = ref(false);
      const modalText = ref('Content of the modal');

      return () => (
        <section data-testid="modal-async-story">
          <p data-testid="modal-async-state">{modalText.value}</p>
          <button
            type="button"
            onClick={() => {
              open.value = true;
              modalText.value = 'Content of the modal';
              confirmLoading.value = false;
            }}
          >
            Open Modal with async logic
          </button>
          <Modal
            title="Title"
            open={open.value}
            confirmLoading={confirmLoading.value}
            getContainer={false}
            onUpdate:open={(nextOpen: boolean) => {
              open.value = nextOpen;
            }}
            onOk={() => {
              modalText.value = 'The modal will be closed after two seconds';
              confirmLoading.value = true;
            }}
          >
            <p>{modalText.value}</p>
          </Modal>
        </section>
      );
    },
  }),
};

export const ButtonProps: Story = {
  render: () => ({
    setup: () => {
      const open = ref(false);

      return () => (
        <section data-testid="modal-button-props-story">
          <button
            type="button"
            onClick={() => {
              open.value = true;
            }}
          >
            Open Modal with customized button props
          </button>
          <Modal
            title="Basic Modal"
            open={open.value}
            getContainer={false}
            okButtonProps={{ disabled: true }}
            cancelButtonProps={{ disabled: true }}
            onUpdate:open={(nextOpen: boolean) => {
              open.value = nextOpen;
            }}
          >
            <p>Disabled footer actions</p>
          </Modal>
        </section>
      );
    },
  }),
};
