// @ts-nocheck
import { h, ref } from 'vue';
import { Input } from '../../src';

const meta = {
  title: 'Manual/Input',
};

export default meta;

export const Basic = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'input-manual-story' }, [
        h(
          'p',
          { 'data-testid': 'input-story-marker' },
          'Input manual coverage'
        ),
        h(Input, { modelValue: '输入内容', placeholder: '请输入' }),
      ]),
  }),
};

export const SizeVariants = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'input-size-story' }, [
        h(
          'div',
          { style: { display: 'flex', flexDirection: 'column', gap: '12px' } },
          [
            h(Input, { size: 'large', placeholder: 'large size' }),
            h(Input, { placeholder: 'default size' }),
            h(Input, { size: 'small', placeholder: 'small size' }),
          ]
        ),
      ]),
  }),
};

export const ControlledValue = {
  render: () => ({
    setup: () => {
      const value = ref('Hello world!');

      return () =>
        h('section', { 'data-testid': 'input-controlled-story' }, [
          h('p', { 'data-testid': 'input-controlled-state' }, value.value),
          h(Input, {
            modelValue: value.value,
            placeholder: 'input placeholder',
            'onUpdate:modelValue': (nextValue) => {
              value.value = nextValue;
            },
          }),
        ]);
    },
  }),
};

export const AddonVariants = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'input-addon-story' }, [
        h(
          'div',
          { style: { display: 'flex', flexDirection: 'column', gap: '12px' } },
          [
            h(Input, {
              addonBefore: 'http://',
              addonAfter: '.com',
              modelValue: 'mysite',
            }),
            h(Input, {
              addonBefore: 'https://',
              addonAfter: '.org',
              modelValue: 'mysite',
            }),
            h(Input, {
              addonBefore: 'http://',
              suffix: '.com',
              modelValue: 'mysite',
            }),
          ]
        ),
      ]),
  }),
};
