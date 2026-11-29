import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { DatePicker } from '../../src';

const meta: Meta = {
  title: 'Manual/DatePicker',
};

export default meta;

type Story = StoryObj;

const rowStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  marginBottom: '12px',
};

const pickerRow = (label: string, props: Record<string, unknown>) => (
  <div style={rowStyle}>
    <span style={{ width: '80px', display: 'inline-block' }}>{label}</span>
    <DatePicker {...props} />
  </div>
);

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="date-picker-manual-story">
        <p data-testid="date-picker-story-marker">DatePicker manual coverage</p>
        <DatePicker placeholder="选择日期" />
      </section>
    ),
  }),
};

export const PickerModes: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="date-picker-modes-story">
        {pickerRow('date', { placeholder: 'Select date' })}
        {pickerRow('week', { picker: 'week', placeholder: 'Select week' })}
        {pickerRow('month', { picker: 'month', placeholder: 'Select month' })}
        {pickerRow('quarter', {
          picker: 'quarter',
          placeholder: 'Select quarter',
        })}
        {pickerRow('year', { picker: 'year', placeholder: 'Select year' })}
      </section>
    ),
  }),
};

export const SizeVariants: Story = {
  render: () => ({
    setup: () => {
      const size = ref('medium');

      return () => (
        <section data-testid="date-picker-size-story">
          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
            {['large', 'medium', 'small'].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => {
                  size.value = value;
                }}
              >
                {value === 'large'
                  ? 'Large'
                  : value === 'medium'
                    ? 'Medium'
                    : 'Small'}
              </button>
            ))}
          </div>
          <p data-testid="date-picker-size-state">size: {size.value}</p>
          {pickerRow('date', {
            size: size.value,
            placeholder: `${size.value} date`,
          })}
          {pickerRow('month', {
            size: size.value,
            picker: 'month',
            placeholder: `${size.value} month`,
          })}
          {pickerRow('week', {
            size: size.value,
            picker: 'week',
            placeholder: `${size.value} week`,
          })}
        </section>
      );
    },
  }),
};

export const DisabledStates: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="date-picker-disabled-story">
        {pickerRow('disabled date', {
          disabled: true,
          'aria-label': 'disabled date',
          placeholder: 'Disabled date',
        })}
        {pickerRow('disabled month', {
          disabled: true,
          picker: 'month',
          'aria-label': 'disabled month',
          placeholder: 'Disabled month',
        })}
        {pickerRow('disabled year', {
          disabled: true,
          picker: 'year',
          'aria-label': 'disabled year',
          placeholder: 'Disabled year',
        })}
      </section>
    ),
  }),
};
