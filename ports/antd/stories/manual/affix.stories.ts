import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { createElement } from 'react';
import { h, ref } from 'vue';
import { Affix } from '../../src';

const meta = {
  title: 'Manual/Affix',
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'affix-manual-story' }, [
        h(
          'p',
          { 'data-testid': 'affix-story-marker' },
          'Affix manual coverage'
        ),
        h(Affix, { offsetTop: 8, children: '固定操作入口' }),
      ]),
  }),
};

export const OffsetControls: Story = {
  render: () => ({
    setup: () => {
      const top = ref(100);
      const bottom = ref(100);

      return () =>
        h('section', { 'data-testid': 'affix-offset-story' }, [
          h(
            'p',
            { 'data-testid': 'affix-top-offset' },
            `top offset: ${top.value}`
          ),
          h(Affix, {
            offsetTop: top.value,
            children: createElement(
              'button',
              {
                className: 'ant-btn ant-btn-primary',
                type: 'button',
                onClick: () => {
                  top.value += 10;
                },
              },
              'Affix top'
            ),
          }),
          h('br'),
          h(Affix, {
            offsetBottom: bottom.value,
            children: createElement(
              'button',
              {
                className: 'ant-btn ant-btn-primary',
                type: 'button',
                onClick: () => {
                  bottom.value += 10;
                },
              },
              'Affix bottom'
            ),
          }),
          h(
            'p',
            { 'data-testid': 'affix-bottom-offset' },
            `bottom offset: ${bottom.value}`
          ),
        ]);
    },
  }),
};

export const OnChangeStatus: Story = {
  render: () => ({
    setup: () => {
      const state = ref('waiting');

      return () =>
        h('section', { 'data-testid': 'affix-on-change-story' }, [
          h(Affix, {
            offsetTop: 120,
            onChange: (affixed: boolean | undefined) => {
              state.value = affixed ? 'affixed' : 'released';
            },
            children: createElement(
              'button',
              { className: 'ant-btn', type: 'button' },
              '120px to affix top'
            ),
          }),
          h(
            'p',
            { 'data-testid': 'affix-change-state' },
            `state: ${state.value}`
          ),
        ]);
    },
  }),
};
