// @ts-nocheck
import { h } from 'vue';
import { Cascader } from '../../src';

const meta = {
  title: 'Manual/Cascader',
};

export default meta;

const options = [
  {
    value: 'zhejiang',
    label: 'Zhejiang',
    children: [
      {
        value: 'hangzhou',
        label: 'Hangzhou',
        children: [{ value: 'xihu', label: 'West Lake' }],
      },
    ],
  },
  {
    value: 'jiangsu',
    label: 'Jiangsu',
    children: [
      {
        value: 'nanjing',
        label: 'Nanjing',
        children: [{ value: 'zhonghuamen', label: 'Zhong Hua Men' }],
      },
    ],
  },
];

export const Basic = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'cascader-manual-story' }, [
        h(
          'p',
          { 'data-testid': 'cascader-story-marker' },
          'Cascader manual coverage'
        ),
        h(Cascader, { options, placeholder: '选择地区' }),
      ]),
  }),
};

export const OptionsTree = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'cascader-options-story' }, [
        h(Cascader, { options, placeholder: 'Please select' }),
        h(
          'p',
          { 'data-testid': 'cascader-options-summary' },
          'Zhejiang / Hangzhou / West Lake'
        ),
      ]),
  }),
};

export const SizeVariants = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'cascader-size-story' }, [
        h('p', 'large'),
        h(Cascader, { size: 'large', options }),
        h('br'),
        h('p', 'middle'),
        h(Cascader, { options }),
        h('br'),
        h('p', 'small'),
        h(Cascader, { size: 'small', options }),
      ]),
  }),
};

export const DefaultValue = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'cascader-default-story' }, [
        h(Cascader, {
          defaultValue: ['zhejiang', 'hangzhou', 'xihu'],
          options,
        }),
        h('p', 'Zhejiang / Hangzhou / West Lake'),
      ]),
  }),
};

export const ChangeOnSelect = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'cascader-change-story' }, [
        h('p', 'changeOnSelect enabled'),
        h(Cascader, {
          options,
          changeOnSelect: true,
        }),
      ]),
  }),
};
