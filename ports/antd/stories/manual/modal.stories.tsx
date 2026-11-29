// @ts-nocheck
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { createElement } from 'react';
import { h, ref } from 'vue';
import { Modal } from '../../src';

const meta = {
  title: 'Manual/Modal',
} satisfies Meta;

export default meta;

type Story = StoryObj;

const modalContent = [
  createElement('p', { key: 'content-1' }, 'Some contents...'),
  createElement('p', { key: 'content-2' }, 'Some contents...'),
  createElement('p', { key: 'content-3' }, 'Some contents...'),
];

export const Basic: Story = {
  render: () => ({
    setup: () => {
      const open = ref(false);

      return () =>
        h('section', { 'data-testid': 'modal-basic-story' }, [
          h(
            'p',
            { 'data-testid': 'modal-open-state' },
            open.value ? 'open' : 'closed'
          ),
          h(
            'button',
            {
              type: 'button',
              onClick: () => {
                open.value = true;
              },
            },
            'Open Modal'
          ),
          h(Modal, {
            title: 'Basic Modal',
            open: open.value,
            getContainer: false,
            closable: { 'aria-label': 'Custom Close Button' },
            'onUpdate:open': (nextOpen) => {
              open.value = nextOpen;
            },
            onOk: () => {
              open.value = false;
            },
            children: modalContent,
          }),
        ]);
    },
  }),
};

export const AsyncLoading: Story = {
  render: () => ({
    setup: () => {
      const open = ref(false);
      const confirmLoading = ref(false);
      const modalText = ref('Content of the modal');

      return () =>
        h('section', { 'data-testid': 'modal-async-story' }, [
          h('p', { 'data-testid': 'modal-async-state' }, modalText.value),
          h(
            'button',
            {
              type: 'button',
              onClick: () => {
                open.value = true;
                modalText.value = 'Content of the modal';
                confirmLoading.value = false;
              },
            },
            'Open Modal with async logic'
          ),
          h(Modal, {
            title: 'Title',
            open: open.value,
            confirmLoading: confirmLoading.value,
            getContainer: false,
            'onUpdate:open': (nextOpen) => {
              open.value = nextOpen;
            },
            onOk: () => {
              modalText.value = 'The modal will be closed after two seconds';
              confirmLoading.value = true;
            },
            children: createElement('p', null, modalText.value),
          }),
        ]);
    },
  }),
};

export const ButtonProps: Story = {
  render: () => ({
    setup: () => {
      const open = ref(false);

      return () =>
        h('section', { 'data-testid': 'modal-button-props-story' }, [
          h(
            'button',
            {
              type: 'button',
              onClick: () => {
                open.value = true;
              },
            },
            'Open Modal with customized button props'
          ),
          h(Modal, {
            title: 'Basic Modal',
            open: open.value,
            getContainer: false,
            okButtonProps: { disabled: true },
            cancelButtonProps: { disabled: true },
            'onUpdate:open': (nextOpen) => {
              open.value = nextOpen;
            },
            children: createElement('p', null, 'Disabled footer actions'),
          }),
        ]);
    },
  }),
};
