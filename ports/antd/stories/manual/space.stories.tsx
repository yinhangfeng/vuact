import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Space } from '../../src';

const meta: Meta = {
  title: 'Manual/Space',
};

export default meta;

type Story = StoryObj;

const button = (
  label: string,
  type: 'button' | 'reset' | 'submit' = 'button'
) => (
  <button type={type} style={{ padding: '4px 12px' }}>
    {label}
  </button>
);

const block = () => (
  <span
    style={{
      display: 'inline-block',
      padding: '20px 8px',
      background: '#f0f5ff',
      border: '1px solid #adc6ff',
    }}
  >
    Block
  </span>
);

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="space-basic-story">
        <Space>
          <span>Space</span>
          {button('Button')}
          {button('Click to Upload')}
          {button('Confirm')}
        </Space>
      </section>
    ),
  }),
};

export const SizeControls: Story = {
  render: () => ({
    setup: () => {
      const size = ref<'small' | 'middle' | 'large'>('small');
      const options = ['small', 'middle', 'large'] as const;

      return () => (
        <section data-testid="space-size-story">
          <p data-testid="space-size-state">Size: {size.value}</p>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
            {options.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => {
                  size.value = option;
                }}
              >
                {option}
              </button>
            ))}
          </div>
          <Space size={size.value}>
            {button('Primary')}
            {button('Default')}
            {button('Dashed')}
            {button('Link')}
          </Space>
        </section>
      );
    },
  }),
};

export const AlignVariants: Story = {
  render: () => ({
    setup: () => () => (
      <section
        data-testid="space-align-story"
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}
      >
        {(['center', 'start', 'end', 'baseline'] as const).map((align) => (
          <div key={align}>
            <Space align={align}>
              <span>{align}</span>
              {button('Primary')}
              {block()}
            </Space>
          </div>
        ))}
      </section>
    ),
  }),
};
