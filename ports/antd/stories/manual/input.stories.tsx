import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Input } from '../../src';

const meta: Meta = {
  title: 'Manual/Input',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="input-manual-story">
        <p data-testid="input-story-marker">Input manual coverage</p>
        <Input modelValue="输入内容" placeholder="请输入" />
      </section>
    ),
  }),
};

export const SizeVariants: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="input-size-story">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <Input size="large" placeholder="large size" />
          <Input placeholder="default size" />
          <Input size="small" placeholder="small size" />
        </div>
      </section>
    ),
  }),
};

export const ControlledValue: Story = {
  render: () => ({
    setup: () => {
      const value = ref('Hello world!');

      return () => (
        <section data-testid="input-controlled-story">
          <p data-testid="input-controlled-state">{value.value}</p>
          <Input
            modelValue={value.value}
            placeholder="input placeholder"
            onUpdate:modelValue={(nextValue: string) => {
              value.value = nextValue;
            }}
          />
        </section>
      );
    },
  }),
};

export const AddonVariants: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="input-addon-story">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <Input addonBefore="http://" addonAfter=".com" modelValue="mysite" />
          <Input addonBefore="https://" addonAfter=".org" modelValue="mysite" />
          <Input addonBefore="http://" suffix=".com" modelValue="mysite" />
        </div>
      </section>
    ),
  }),
};
