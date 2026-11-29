// @ts-nocheck
import { h } from 'vue';
import { Divider } from '../../src';

const meta = {
  title: 'Manual/Divider',
};

export default meta;

const paragraph =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed nonne merninisti licere mihi ista probare, quae sunt a te dicta? Refert tamen, quo modo.';

export const Basic = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'divider-manual-story' }, [
        h(
          'p',
          { 'data-testid': 'divider-story-marker' },
          'Divider manual coverage'
        ),
        h(Divider, { children: '分组标题' }),
      ]),
  }),
};

export const HorizontalSeparators = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'divider-horizontal-story' }, [
        h('p', paragraph),
        h(Divider),
        h('p', paragraph),
        h(Divider, { dashed: true }),
        h('p', paragraph),
      ]),
  }),
};

export const SizeVariants = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'divider-size-story' }, [
        h('p', 'small'),
        h('p', paragraph),
        h(Divider, { size: 'small' }),
        h('p', 'medium'),
        h('p', paragraph),
        h(Divider, { size: 'medium' }),
        h('p', 'large'),
        h('p', paragraph),
        h(Divider, { size: 'large' }),
      ]),
  }),
};

export const CustomizedStyle = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'divider-custom-style-story' }, [
        h(Divider, {
          style: { borderWidth: '2px', borderColor: '#7cb305' },
        }),
        h(Divider, {
          dashed: true,
          style: { borderColor: '#7cb305' },
        }),
        h(Divider, {
          dashed: true,
          style: { borderColor: '#7cb305' },
          children: 'Text',
        }),
        h('p', 'vertical'),
        h(
          'div',
          {
            style: {
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              minHeight: '60px',
            },
          },
          [
            h('span', 'Left'),
            h(Divider, {
              vertical: true,
              style: { height: '60px', borderColor: '#7cb305' },
            }),
            h('span', 'Right'),
          ]
        ),
      ]),
  }),
};
