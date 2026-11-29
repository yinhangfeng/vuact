// @ts-nocheck
import { createElement } from 'react';
import { h, ref } from 'vue';
import { Button, Steps } from '../../src';

const meta = {
  title: 'Manual/Steps',
};

export default meta;

const baseItems = [
  { title: 'Finished', subTitle: undefined },
  { title: 'In Progress', subTitle: 'Left 00:00:08' },
  { title: 'Waiting', subTitle: undefined },
];

export const Basic = {
  render: () => ({
    setup: () => () =>
      h(
        'section',
        {
          'data-testid': 'steps-basic-story',
          style: { display: 'flex', flexDirection: 'column', gap: '16px' },
        },
        [
          h(Steps, { current: 1, items: baseItems }),
          h(Steps, { current: 1, items: baseItems, variant: 'outlined' }),
          h(Steps, { current: 1, items: baseItems, size: 'small' }),
          h(Steps, {
            current: 1,
            items: baseItems,
            size: 'small',
            variant: 'outlined',
          }),
        ]
      ),
  }),
};

const stepNextSteps = [
  { key: 'first', title: 'First', content: 'First-content' },
  { key: 'second', title: 'Second', content: 'Second-content' },
  { key: 'last', title: 'Last', content: 'Last-content' },
];

export const StepNext = {
  render: () => ({
    setup: () => {
      const current = ref(0);
      const next = () => {
        if (current.value < stepNextSteps.length - 1) {
          current.value += 1;
        }
      };
      const prev = () => {
        if (current.value > 0) {
          current.value -= 1;
        }
      };

      return () =>
        h(
          'section',
          {
            'data-testid': 'steps-step-next-story',
            style: { display: 'flex', flexDirection: 'column', gap: '16px' },
          },
          [
            h(
              'p',
              { 'data-testid': 'steps-current' },
              `current: ${current.value}`
            ),
            h(Steps, {
              current: current.value,
              items: stepNextSteps.map((item) => ({
                key: item.key,
                title: item.title,
              })),
            }),
            h(
              'div',
              {
                style: {
                  border: '1px dashed #d9d9d9',
                  borderRadius: 8,
                  padding: 16,
                  textAlign: 'center',
                  color: '#999',
                },
              },
              stepNextSteps[current.value].content
            ),
            h('div', { style: { display: 'flex', gap: '8px' } }, [
              current.value > 0 &&
                h(Button, {
                  onClick: prev,
                  children: 'Previous',
                }),
              current.value < stepNextSteps.length - 1 &&
                h(Button, {
                  type: 'primary',
                  onClick: next,
                  children: 'Next',
                }),
              current.value === stepNextSteps.length - 1 &&
                h(Button, {
                  type: 'primary',
                  children: 'Done',
                }),
            ]),
          ]
        );
    },
  }),
};

const errorItems = [
  { title: 'Finished' },
  { title: 'In Process' },
  { title: 'Waiting' },
];

export const ErrorAndVertical = {
  render: () => ({
    setup: () => () =>
      h(
        'section',
        {
          'data-testid': 'steps-error-vertical-story',
          style: { display: 'flex', flexDirection: 'column', gap: '24px' },
        },
        [
          h(Steps, { current: 1, status: 'error', items: errorItems }),
          h('div', { style: { display: 'flex', gap: '24px' } }, [
            h('div', { style: { flex: 1 } }, [
              h(Steps, {
                orientation: 'vertical',
                current: 1,
                items: errorItems,
              }),
            ]),
            h('div', { style: { flex: 1 } }, [
              h(Steps, {
                orientation: 'vertical',
                current: 1,
                items: errorItems,
                size: 'small',
              }),
            ]),
          ]),
        ]
      ),
  }),
};
