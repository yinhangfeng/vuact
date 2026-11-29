import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { h, ref } from 'vue';
import { Button, Flex } from '../../src';

const meta = {
  title: 'Manual/Button',
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'button-manual-story' }, [
        h(
          'p',
          { 'data-testid': 'button-story-marker' },
          'Button manual coverage'
        ),
        h(Button, { type: 'primary', children: '提交订单' }),
      ]),
  }),
};

export const Variants: Story = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'button-variants-story' }, [
        h('h3', 'Button basic demo variants'),
        h(Flex, {
          gap: 'small',
          wrap: true,
          children: [
            h(Button, { type: 'primary', children: 'Primary Button' }),
            h(Button, { children: 'Default Button' }),
            h(Button, { type: 'dashed', children: 'Dashed Button' }),
            h(Button, { type: 'text', children: 'Text Button' }),
            h(Button, { type: 'link', children: 'Link Button' }),
          ],
        }),
      ]),
  }),
};

export const LoadingState: Story = {
  render: () => ({
    setup: () => {
      const loading = ref(false);
      const enterLoading = () => {
        loading.value = true;
        window.setTimeout(() => {
          loading.value = false;
        }, 800);
      };

      return () =>
        h('section', { 'data-testid': 'button-loading-story' }, [
          h('h3', 'Button loading demo'),
          h(Flex, {
            gap: 'small',
            vertical: true,
            children: [
              h(Flex, {
                gap: 'small',
                align: 'center',
                wrap: true,
                children: [
                  h(Button, {
                    type: 'primary',
                    loading: true,
                    children: 'Loading',
                  }),
                  h(Button, {
                    type: 'primary',
                    size: 'small',
                    loading: true,
                    children: 'Loading',
                  }),
                ],
              }),
              h(Flex, {
                gap: 'small',
                wrap: true,
                children: [
                  h(Button, {
                    type: 'primary',
                    loading: loading.value,
                    onClick: enterLoading,
                    children: 'Icon Start',
                  }),
                  h(Button, {
                    type: 'primary',
                    loading: loading.value,
                    iconPlacement: 'end',
                    onClick: enterLoading,
                    children: 'Icon End',
                  }),
                ],
              }),
            ],
          }),
        ]);
    },
  }),
};

export const BlockButtons: Story = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'button-block-story' }, [
        h('h3', 'Button block demo'),
        h(Flex, {
          vertical: true,
          gap: 'small',
          style: { width: '100%' },
          children: [
            h(Button, { type: 'primary', block: true, children: 'Primary' }),
            h(Button, { block: true, children: 'Default' }),
            h(Button, { type: 'dashed', block: true, children: 'Dashed' }),
            h(Button, { disabled: true, block: true, children: 'disabled' }),
            h(Button, { type: 'text', block: true, children: 'text' }),
            h(Button, { type: 'link', block: true, children: 'Link' }),
          ],
        }),
      ]),
  }),
};
