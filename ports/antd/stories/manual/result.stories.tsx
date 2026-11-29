// @ts-nocheck
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { createElement } from 'react';
import { h } from 'vue';
import { Result } from '../../src';

const meta = {
  title: 'Manual/Result',
} satisfies Meta;

export default meta;

type Story = StoryObj;

const backHomeButton = createElement('button', { type: 'button' }, 'Back Home');

export const Basic: Story = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'result-basic-story' }, [
        h(Result, {
          status: '403',
          title: '403',
          subTitle: 'Sorry, you are not authorized to access this page.',
          extra: backHomeButton,
        }),
      ]),
  }),
};

export const NotFound: Story = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'result-not-found-story' }, [
        h(Result, {
          status: '404',
          title: '404',
          subTitle: 'Sorry, the page you visited does not exist.',
          extra: backHomeButton,
        }),
      ]),
  }),
};

export const ServerError: Story = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'result-server-error-story' }, [
        h(Result, {
          status: '500',
          title: '500',
          subTitle: 'Sorry, something went wrong.',
          extra: backHomeButton,
        }),
      ]),
  }),
};
