import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { h } from 'vue';
import { Alert, Button, Space } from '../../src';

const meta = {
  title: 'Manual/Alert',
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'alert-manual-story' }, [
        h(
          'p',
          { 'data-testid': 'alert-story-marker' },
          'Alert manual coverage'
        ),
        h(Alert, {
          type: 'success',
          title: '保存成功',
          description: '静态提示用于校验内容渲染',
        }),
      ]),
  }),
};

export const SuccessAndDescription: Story = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'alert-success-description-story' }, [
        h(Alert, { title: 'Success Text', type: 'success' }),
        h('br'),
        h(Alert, {
          title: 'Success Text',
          description:
            'Success Description Success Description Success Description',
          type: 'success',
        }),
      ]),
  }),
};

export const ActionList: Story = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'alert-action-story' }, [
        h(Alert, {
          title: 'Success Tips',
          type: 'success',
          showIcon: true,
          action: h(Button, { size: 'small', type: 'text', children: 'UNDO' }),
          closable: true,
        }),
        h('br'),
        h(Alert, {
          title: 'Error Text',
          showIcon: true,
          description:
            'Error Description Error Description Error Description Error Description',
          type: 'error',
          action: h(Button, {
            size: 'small',
            danger: true,
            children: 'Detail',
          }),
        }),
        h('br'),
        h(Alert, {
          title: 'Warning Text',
          type: 'warning',
          action: h(Space, {
            children: [
              h(Button, { type: 'text', size: 'small', children: 'Done' }),
            ],
          }),
          closable: true,
        }),
        h('br'),
        h(Alert, {
          title: 'Info Text',
          description:
            'Info Description Info Description Info Description Info Description',
          type: 'info',
          action: h(Button, {
            size: 'small',
            type: 'primary',
            children: 'Accept',
          }),
          closable: true,
        }),
      ]),
  }),
};
