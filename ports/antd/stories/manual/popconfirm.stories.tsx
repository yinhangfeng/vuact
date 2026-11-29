// @ts-nocheck
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { createElement } from 'react';
import { h, ref } from 'vue';
import { Popconfirm } from '../../src';

const meta = {
  title: 'Manual/Popconfirm',
} satisfies Meta;

export default meta;

type Story = StoryObj;

const button = (label, props = {}) =>
  createElement(
    'button',
    {
      type: 'button',
      ...props,
    },
    label
  );

export const Basic: Story = {
  render: () => ({
    setup: () => {
      const open = ref(false);
      const action = ref('idle');

      return () =>
        h('section', { 'data-testid': 'popconfirm-basic-story' }, [
          h('p', { 'data-testid': 'popconfirm-action-state' }, action.value),
          h(Popconfirm, {
            title: 'Delete the task',
            description: 'Are you sure to delete this task?',
            open: open.value,
            okText: 'Yes',
            cancelText: 'No',
            getPopupContainer: (trigger) => trigger.parentElement,
            'onUpdate:open': (nextOpen) => {
              open.value = nextOpen;
            },
            onConfirm: () => {
              action.value = 'Click on Yes';
              open.value = false;
            },
            onCancel: () => {
              action.value = 'Click on No';
              open.value = false;
            },
            children: button('Delete'),
          }),
        ]);
    },
  }),
};

export const AsyncConfirm: Story = {
  render: () => ({
    setup: () => {
      const open = ref(false);
      const confirmLoading = ref(false);

      return () =>
        h('section', { 'data-testid': 'popconfirm-async-story' }, [
          h(
            'p',
            { 'data-testid': 'popconfirm-loading-state' },
            confirmLoading.value ? 'loading' : 'idle'
          ),
          h(Popconfirm, {
            title: 'Title',
            description: 'Open Popconfirm with async logic',
            open: open.value,
            okButtonProps: { loading: confirmLoading.value },
            getPopupContainer: (trigger) => trigger.parentElement,
            'onUpdate:open': (nextOpen) => {
              open.value = nextOpen;
            },
            onConfirm: () => {
              confirmLoading.value = true;
            },
            onCancel: () => {
              open.value = false;
            },
            children: button('Open Popconfirm with async logic'),
          }),
        ]);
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

      return () =>
        h('section', { 'data-testid': 'popconfirm-conditional-story' }, [
          h(
            'p',
            { 'data-testid': 'popconfirm-condition-state' },
            condition.value ? 'direct' : 'confirm'
          ),
          h('p', { 'data-testid': 'popconfirm-action-state' }, action.value),
          h(Popconfirm, {
            title: 'Delete the task',
            description: 'Are you sure to delete this task?',
            open: open.value,
            okText: 'Yes',
            cancelText: 'No',
            getPopupContainer: (trigger) => trigger.parentElement,
            'onUpdate:open': (nextOpen) => {
              if (!nextOpen) {
                open.value = false;
                return;
              }

              if (condition.value) {
                confirm();
                return;
              }

              open.value = true;
            },
            onConfirm: confirm,
            onCancel: () => {
              open.value = false;
              action.value = 'Click on cancel.';
            },
            children: button('Delete a task'),
          }),
        ]);
    },
  }),
};
