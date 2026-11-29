// @ts-nocheck
import { h, ref } from 'vue';
import { Select } from '../../src';

const meta = {
  title: 'Manual/Select',
};

export default meta;

const baseOptions = [
  { value: 'jack', label: 'Jack' },
  { value: 'lucy', label: 'Lucy' },
  { value: 'Yiminghe', label: 'yiminghe' },
  { value: 'disabled', label: 'Disabled', disabled: true },
];

const generatedOptions = Array.from({ length: 26 }, (_, index) => {
  const value = (index + 10).toString(36) + (index + 10);
  return { value, label: value };
});

export const Basic = {
  render: () => ({
    setup: () => {
      const value = ref('lucy');

      return () =>
        h(
          'section',
          {
            'data-testid': 'select-basic-story',
            style: {
              display: 'flex',
              flexWrap: 'wrap',
              gap: '12px',
              alignItems: 'center',
            },
          },
          [
            h(
              'p',
              { 'data-testid': 'select-value-state' },
              `Selected: ${value.value}`
            ),
            h(
              'div',
              { 'data-testid': 'select-basic-enabled' },
              h(Select, {
                modelValue: value.value,
                'onUpdate:modelValue': (nextValue) => {
                  value.value = nextValue;
                },
                style: { width: '120px' },
                options: baseOptions,
              })
            ),
            h(
              'div',
              { 'data-testid': 'select-basic-disabled' },
              h(Select, {
                modelValue: 'lucy',
                style: { width: '120px' },
                disabled: true,
                options: [{ value: 'lucy', label: 'Lucy' }],
              })
            ),
            h(Select, {
              modelValue: 'lucy',
              style: { width: '120px' },
              loading: true,
              options: [{ value: 'lucy', label: 'Lucy' }],
            }),
            h(Select, {
              modelValue: 'lucy',
              style: { width: '120px' },
              allowClear: true,
              options: [{ value: 'lucy', label: 'Lucy' }],
              placeholder: 'select it',
            }),
          ]
        );
    },
  }),
};

export const SizeAndModes = {
  render: () => ({
    setup: () => () =>
      h(
        'section',
        {
          'data-testid': 'select-size-story',
          style: {
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            width: '100%',
          },
        },
        [
          h('strong', null, 'Large'),
          h(Select, {
            size: 'large',
            modelValue: 'a10',
            style: { width: '200px' },
            options: generatedOptions,
          }),
          h('strong', null, 'Default'),
          h(Select, {
            mode: 'multiple',
            modelValue: ['a10', 'c12'],
            placeholder: 'Please select',
            style: { width: '100%' },
            options: generatedOptions,
          }),
          h('strong', null, 'Small'),
          h(Select, {
            mode: 'tags',
            size: 'small',
            modelValue: ['a10', 'c12'],
            placeholder: 'Please select',
            style: { width: '100%' },
            options: generatedOptions,
          }),
        ]
      ),
  }),
};

export const TagsTokenization = {
  render: () => ({
    setup: () => {
      const value = ref([]);

      return () =>
        h('section', { 'data-testid': 'select-tags-story' }, [
          h(Select, {
            mode: 'tags',
            modelValue: value.value,
            'onUpdate:modelValue': (nextValue) => {
              value.value = nextValue;
            },
            style: { width: '100%' },
            tokenSeparators: [','],
            options: generatedOptions,
          }),
        ]);
    },
  }),
};
