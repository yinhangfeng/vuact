// @ts-nocheck
import { createElement } from 'react';
import { h } from 'vue';
import { FloatButton } from '../../src';

const meta = {
  title: 'Manual/FloatButton',
};

export default meta;

const iconNode = (label) =>
  createElement(
    'span',
    {
      style: {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '20px',
        height: '20px',
        fontSize: '12px',
      },
    },
    label
  );

export const Basic = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'float-button-manual-story' }, [
        h(
          'p',
          { 'data-testid': 'float-button-story-marker' },
          'FloatButton manual coverage'
        ),
        h(FloatButton, { tooltip: '快速操作' }),
      ]),
  }),
};

export const TypeVariants = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'float-button-type-story' }, [
        h('p', 'primary'),
        h('p', 'default'),
        h(FloatButton, {
          type: 'primary',
          style: { insetInlineEnd: 24 },
          icon: iconNode('?'),
        }),
        h(FloatButton, {
          type: 'default',
          style: { insetInlineEnd: 94 },
          icon: iconNode('?'),
        }),
      ]),
  }),
};

export const ShapeVariants = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'float-button-shape-story' }, [
        h('p', 'circle'),
        h('p', 'square'),
        h(FloatButton, {
          shape: 'circle',
          type: 'primary',
          style: { insetInlineEnd: 94 },
          icon: iconNode('CS'),
        }),
        h(FloatButton, {
          shape: 'square',
          type: 'primary',
          style: { insetInlineEnd: 24 },
          icon: iconNode('CS'),
        }),
      ]),
  }),
};

export const TooltipVariants = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'float-button-tooltip-story' }, [
        h('p', 'Documents'),
        h(FloatButton, {
          style: { insetBlockEnd: 108 },
          tooltip: {
            title: 'Since 5.25.0+',
            color: 'blue',
            placement: 'top',
          },
        }),
        h(FloatButton, {
          tooltip: createElement('div', null, 'Documents'),
        }),
      ]),
  }),
};

export const BadgeVariants = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'float-button-badge-story' }, [
        h('p', 'dot'),
        h('p', '5'),
        h(FloatButton, {
          shape: 'square',
          badge: { dot: true },
        }),
        h(FloatButton, {
          style: { insetInlineEnd: 94 },
          badge: { count: 5, color: 'blue' },
        }),
      ]),
  }),
};
