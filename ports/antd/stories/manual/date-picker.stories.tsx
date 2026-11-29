// @ts-nocheck
import { h, ref } from 'vue';
import { DatePicker } from '../../src';

const meta = {
  title: 'Manual/DatePicker',
};

export default meta;

const pickerRow = (label, props) =>
  h(
    'div',
    {
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        marginBottom: '12px',
      },
    },
    [
      h('span', { style: { width: '80px', display: 'inline-block' } }, label),
      h(DatePicker, props),
    ]
  );

export const Basic = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'date-picker-manual-story' }, [
        h(
          'p',
          { 'data-testid': 'date-picker-story-marker' },
          'DatePicker manual coverage'
        ),
        h(DatePicker, { placeholder: '选择日期' }),
      ]),
  }),
};

export const PickerModes = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'date-picker-modes-story' }, [
        pickerRow('date', { placeholder: 'Select date' }),
        pickerRow('week', { picker: 'week', placeholder: 'Select week' }),
        pickerRow('month', { picker: 'month', placeholder: 'Select month' }),
        pickerRow('quarter', {
          picker: 'quarter',
          placeholder: 'Select quarter',
        }),
        pickerRow('year', { picker: 'year', placeholder: 'Select year' }),
      ]),
  }),
};

export const SizeVariants = {
  render: () => ({
    setup: () => {
      const size = ref('medium');

      return () =>
        h('section', { 'data-testid': 'date-picker-size-story' }, [
          h(
            'div',
            { style: { display: 'flex', gap: '8px', marginBottom: '12px' } },
            ['large', 'medium', 'small'].map((value) =>
              h(
                'button',
                {
                  key: value,
                  type: 'button',
                  onClick: () => {
                    size.value = value;
                  },
                },
                value === 'large'
                  ? 'Large'
                  : value === 'medium'
                    ? 'Medium'
                    : 'Small'
              )
            )
          ),
          h(
            'p',
            { 'data-testid': 'date-picker-size-state' },
            `size: ${size.value}`
          ),
          pickerRow('date', {
            size: size.value,
            placeholder: `${size.value} date`,
          }),
          pickerRow('month', {
            size: size.value,
            picker: 'month',
            placeholder: `${size.value} month`,
          }),
          pickerRow('week', {
            size: size.value,
            picker: 'week',
            placeholder: `${size.value} week`,
          }),
        ]);
    },
  }),
};

export const DisabledStates = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'date-picker-disabled-story' }, [
        pickerRow('disabled date', {
          disabled: true,
          'aria-label': 'disabled date',
          placeholder: 'Disabled date',
        }),
        pickerRow('disabled month', {
          disabled: true,
          picker: 'month',
          'aria-label': 'disabled month',
          placeholder: 'Disabled month',
        }),
        pickerRow('disabled year', {
          disabled: true,
          picker: 'year',
          'aria-label': 'disabled year',
          placeholder: 'Disabled year',
        }),
      ]),
  }),
};
