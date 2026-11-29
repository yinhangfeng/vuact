import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { ColorPicker } from '../../src';

const meta: Meta = {
  title: 'Manual/ColorPicker',
};

export default meta;

type Story = StoryObj;

const pickerRowStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  marginBottom: '12px',
};

const pickerLabel = (label: string) => (
  <span style={{ minWidth: '80px', display: 'inline-block' }}>{label}</span>
);

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="color-picker-manual-story">
        <p data-testid="color-picker-story-marker">
          ColorPicker manual coverage
        </p>
        <ColorPicker value="#1677ff" showText />
      </section>
    ),
  }),
};

export const SizeVariants: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="color-picker-size-story">
        <div style={pickerRowStyle}>
          {pickerLabel('small')}
          <ColorPicker defaultValue="#1677ff" size="small" />
          <ColorPicker defaultValue="#1677ff" size="small" showText />
        </div>
        <div style={pickerRowStyle}>
          {pickerLabel('middle')}
          <ColorPicker defaultValue="#1677ff" />
          <ColorPicker defaultValue="#1677ff" showText />
        </div>
        <div style={pickerRowStyle}>
          {pickerLabel('large')}
          <ColorPicker defaultValue="#1677ff" size="large" />
          <ColorPicker defaultValue="#1677ff" size="large" showText />
        </div>
      </section>
    ),
  }),
};

export const DisabledState: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="color-picker-disabled-story">
        <p>disabled</p>
        <ColorPicker defaultValue="#1677ff" showText disabled />
      </section>
    ),
  }),
};

export const ControlledColor: Story = {
  render: () => ({
    setup: () => {
      const color = ref('#1677ff');

      const setColor = (nextColor: string | { toHexString?: () => string }) => {
        color.value =
          typeof nextColor === 'string'
            ? nextColor
            : nextColor?.toHexString?.() || color.value;
      };

      return () => (
        <section data-testid="color-picker-controlled-story">
          <div style={pickerRowStyle}>
            <ColorPicker value={color.value} onChange={setColor} showText />
            <ColorPicker
              value={color.value}
              onChangeComplete={setColor}
              showText
            />
          </div>
          <button
            type="button"
            onClick={() => {
              color.value = '#ff4d4f';
            }}
          >
            Set red
          </button>
          <p data-testid="color-picker-controlled-value">{color.value}</p>
        </section>
      );
    },
  }),
};

export const AllowClear: Story = {
  render: () => ({
    setup: () => {
      const color = ref('#1677ff');

      return () => (
        <section data-testid="color-picker-allow-clear-story">
          <p>allowClear</p>
          <ColorPicker
            value={color.value}
            allowClear
            showText
            onChange={(nextColor: string | { toHexString?: () => string }) => {
              color.value =
                typeof nextColor === 'string'
                  ? nextColor
                  : nextColor?.toHexString?.() || '';
            }}
          />
          <p>{color.value || 'cleared'}</p>
        </section>
      );
    },
  }),
};
