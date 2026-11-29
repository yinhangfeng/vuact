import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { h, ref } from 'vue';
import { AutoComplete, Flex, Select } from '../../src';

const meta = {
  title: 'Manual/AutoComplete',
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'auto-complete-manual-story' }, [
        h(
          'p',
          { 'data-testid': 'auto-complete-story-marker' },
          'AutoComplete manual coverage'
        ),
        h(AutoComplete, {
          value: '杭州',
          options: [{ value: '杭州' }, { value: '上海' }],
          placeholder: '选择城市',
        }),
      ]),
  }),
};

const mockOptions = (searchText: string) =>
  searchText
    ? [
        { value: searchText },
        { value: searchText.repeat(2) },
        { value: searchText.repeat(3) },
      ]
    : [];

export const DynamicOptions: Story = {
  render: () => ({
    setup: () => {
      const options = ref<{ value: string }[]>([]);
      const anotherOptions = ref<{ value: string }[]>([]);
      const value = ref('');

      return () =>
        h('section', { 'data-testid': 'auto-complete-dynamic-story' }, [
          h(AutoComplete, {
            options: options.value,
            style: { width: '200px' },
            showSearch: {
              onSearch: (text: string) => {
                options.value = mockOptions(text);
              },
            },
            placeholder: 'input here',
          }),
          h('br'),
          h('br'),
          h(AutoComplete, {
            modelValue: value.value,
            'onUpdate:modelValue': (data: string) => {
              value.value = data;
            },
            showSearch: {
              onSearch: (text: string) => {
                anotherOptions.value = mockOptions(text);
              },
            },
            options: anotherOptions.value,
            style: { width: '200px' },
            placeholder: 'control mode',
          }),
          h(
            'p',
            { 'data-testid': 'auto-complete-controlled-value' },
            `controlled value: ${value.value}`
          ),
        ]);
    },
  }),
};

export const AllowClearOptions: Story = {
  render: () => ({
    setup: () => {
      const options = ref<{ value: string }[]>([]);
      const updateOptions = (text: string) => {
        options.value = mockOptions(text);
      };

      return () =>
        h('section', { 'data-testid': 'auto-complete-allow-clear-story' }, [
          h(AutoComplete, {
            options: options.value,
            style: { width: '200px' },
            showSearch: { onSearch: updateOptions },
            placeholder: 'UnClearable',
            allowClear: false,
          }),
          h('br'),
          h('br'),
          h(AutoComplete, {
            options: options.value,
            style: { width: '200px' },
            showSearch: { onSearch: updateOptions },
            placeholder: 'Customized clear icon',
            allowClear: true,
          }),
        ]);
    },
  }),
};

export const SelectSizePairs: Story = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'auto-complete-size-story' }, [
        h(Flex, {
          vertical: true,
          gap: 16,
          children: ['small', 'middle', 'large'].map((size) =>
            h('div', { style: { display: 'flex', gap: '8px' } }, [
              h('span', `${size}:`),
              h(Select, {
                value: 'centered',
                size,
                style: { width: '200px' },
                showSearch: { searchValue: 'centered' },
              }),
              h(AutoComplete, {
                modelValue: 'centered',
                size,
                style: { width: '200px' },
              }),
            ])
          ),
        }),
      ]),
  }),
};
