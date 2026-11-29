// @ts-nocheck
import { h, ref } from 'vue';
import { ColorPicker } from '../../src';

const meta = {
  title: 'Manual/ColorPicker',
};

export default meta;

const pickerRowStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  marginBottom: '12px',
};

const pickerLabel = (label) =>
  h('span', { style: { minWidth: '80px', display: 'inline-block' } }, label);

export const Basic = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'color-picker-manual-story' }, [
        h(
          'p',
          { 'data-testid': 'color-picker-story-marker' },
          'ColorPicker manual coverage'
        ),
        h(ColorPicker, { value: '#1677ff', showText: true }),
      ]),
  }),
};

export const SizeVariants = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'color-picker-size-story' }, [
        h('div', { style: pickerRowStyle }, [
          pickerLabel('small'),
          h(ColorPicker, { defaultValue: '#1677ff', size: 'small' }),
          h(ColorPicker, {
            defaultValue: '#1677ff',
            size: 'small',
            showText: true,
          }),
        ]),
        h('div', { style: pickerRowStyle }, [
          pickerLabel('middle'),
          h(ColorPicker, { defaultValue: '#1677ff' }),
          h(ColorPicker, { defaultValue: '#1677ff', showText: true }),
        ]),
        h('div', { style: pickerRowStyle }, [
          pickerLabel('large'),
          h(ColorPicker, { defaultValue: '#1677ff', size: 'large' }),
          h(ColorPicker, {
            defaultValue: '#1677ff',
            size: 'large',
            showText: true,
          }),
        ]),
      ]),
  }),
};

export const DisabledState = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'color-picker-disabled-story' }, [
        h('p', 'disabled'),
        h(ColorPicker, {
          defaultValue: '#1677ff',
          showText: true,
          disabled: true,
        }),
      ]),
  }),
};

export const ControlledColor = {
  render: () => ({
    setup: () => {
      const color = ref('#1677ff');

      const setColor = (nextColor) => {
        color.value =
          typeof nextColor === 'string'
            ? nextColor
            : nextColor?.toHexString?.() || color.value;
      };

      return () =>
        h('section', { 'data-testid': 'color-picker-controlled-story' }, [
          h('div', { style: pickerRowStyle }, [
            h(ColorPicker, {
              value: color.value,
              onChange: setColor,
              showText: true,
            }),
            h(ColorPicker, {
              value: color.value,
              onChangeComplete: setColor,
              showText: true,
            }),
          ]),
          h(
            'button',
            {
              type: 'button',
              onClick: () => {
                color.value = '#ff4d4f';
              },
            },
            'Set red'
          ),
          h(
            'p',
            { 'data-testid': 'color-picker-controlled-value' },
            color.value
          ),
        ]);
    },
  }),
};

export const AllowClear = {
  render: () => ({
    setup: () => {
      const color = ref('#1677ff');

      return () =>
        h('section', { 'data-testid': 'color-picker-allow-clear-story' }, [
          h('p', 'allowClear'),
          h(ColorPicker, {
            value: color.value,
            allowClear: true,
            showText: true,
            onChange: (nextColor) => {
              color.value =
                typeof nextColor === 'string'
                  ? nextColor
                  : nextColor?.toHexString?.() || '';
            },
          }),
          h('p', color.value || 'cleared'),
        ]);
    },
  }),
};
