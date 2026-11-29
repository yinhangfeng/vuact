// @ts-nocheck
import { createElement } from 'react';
import { h, ref } from 'vue';
import { Button, Timeline } from '../../src';

const meta = {
  title: 'Manual/Timeline',
};

export default meta;

const clockIcon = createElement(
  'span',
  {
    className: 'anticon anticon-clock-circle',
    role: 'img',
    'aria-label': 'clock-circle',
    style: { fontSize: '16px' },
  },
  createElement(
    'svg',
    {
      viewBox: '64 64 896 896',
      width: '1em',
      height: '1em',
      fill: 'currentColor',
    },
    createElement('path', {
      d: 'M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm176.5 585.7l-28.6 39c-3.2 4.4-9.4 5.3-13.7 2.1L482.7 568.2c-2.1-1.5-3.3-4-3.3-6.5V232c0-5.4 4.4-9.7 9.7-9.7H538c5.4 0 9.7 4.3 9.7 9.7v311.7l132.7 96.3c4.4 3.2 5.4 9.4 2.1 13.7z',
    })
  )
);

const basicItems = [
  { content: 'Create a services site 2015-09-01' },
  { content: 'Solve initial network problems 2015-09-01' },
  { content: 'Technical testing 2015-09-01' },
  { content: 'Network problems being solved 2015-09-01' },
];

export const Basic = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'timeline-basic-story' }, [
        h(Timeline, { items: basicItems }),
      ]),
  }),
};

const alternateItems = [
  { content: 'Create a services site 2015-09-01' },
  { content: 'Solve initial network problems 2015-09-01', color: 'green' },
  {
    icon: clockIcon,
    content:
      'Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium.',
  },
  { color: 'red', content: 'Network problems being solved 2015-09-01' },
  { content: 'Create a services site 2015-09-01' },
  { icon: clockIcon, content: 'Technical testing 2015-09-01' },
];

export const Alternate = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'timeline-alternate-story' }, [
        h(Timeline, { mode: 'alternate', items: alternateItems }),
      ]),
  }),
};

export const ToggleReverse = {
  render: () => ({
    setup: () => {
      const reverse = ref(false);

      return () =>
        h(
          'section',
          {
            'data-testid': 'timeline-toggle-reverse-story',
            style: { display: 'flex', flexDirection: 'column', gap: '16px' },
          },
          [
            h(
              'p',
              { 'data-testid': 'timeline-reverse-state' },
              `reverse: ${reverse.value}`
            ),
            h(Timeline, {
              reverse: reverse.value,
              items: [
                { content: 'Create a services site 2015-09-01' },
                { content: 'Solve initial network problems 2015-09-01' },
                { content: 'Technical testing 2015-09-01' },
                { loading: true, content: 'Recording...' },
              ],
            }),
            h(Button, {
              type: 'primary',
              onClick: () => {
                reverse.value = !reverse.value;
              },
              children: 'Toggle Reverse',
            }),
          ]
        );
    },
  }),
};
