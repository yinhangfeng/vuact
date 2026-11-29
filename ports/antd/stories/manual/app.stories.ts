import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { createElement } from 'react';
import { h } from 'vue';
import { App } from '../../src';

const meta = {
  title: 'Manual/App',
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'app-manual-story' }, [
        h('p', { 'data-testid': 'app-story-marker' }, 'App manual coverage'),
        h(App, { children: 'App 上下文内容' }),
      ]),
  }),
};

export const ProviderActions: Story = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'app-provider-actions-story' }, [
        h(App, {
          message: { maxCount: 1 },
          notification: { placement: 'bottomLeft' },
          children: createElement(
            'section',
            { 'data-testid': 'app-provider-config' },
            createElement(
              'p',
              null,
              'App provider config: notification bottomLeft'
            ),
            createElement(
              'div',
              { style: { display: 'flex', flexWrap: 'wrap', gap: '8px' } },
              createElement(
                'button',
                { className: 'ant-btn ant-btn-primary', type: 'button' },
                'Open message'
              ),
              createElement(
                'button',
                { className: 'ant-btn ant-btn-primary', type: 'button' },
                'Open modal'
              ),
              createElement(
                'button',
                { className: 'ant-btn ant-btn-primary', type: 'button' },
                'Open notification'
              )
            )
          ),
        }),
      ]),
  }),
};
