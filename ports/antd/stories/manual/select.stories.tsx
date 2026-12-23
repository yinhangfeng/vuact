import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Select } from '../../src';

const meta: Meta = {
  title: 'Manual/Select',
};

export default meta;

type Story = StoryObj;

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

export const Basic: Story = {
  render: () => ({
    setup: () => {
      const value = ref('lucy');

      return () => (
        <section
          data-testid="select-basic-story"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '12px',
            alignItems: 'center',
          }}
        >
          <p data-testid="select-value-state">Selected: {value.value}</p>
          <div data-testid="select-basic-enabled">
            <Select
              modelValue={value.value}
              onUpdate:modelValue={(nextValue: string) => {
                value.value = nextValue;
              }}
              style={{ width: '120px' }}
              options={baseOptions}
            />
          </div>
          <div data-testid="select-basic-disabled">
            <Select
              modelValue="lucy"
              style={{ width: '120px' }}
              disabled
              options={[{ value: 'lucy', label: 'Lucy' }]}
            />
          </div>
          <Select
            modelValue="lucy"
            style={{ width: '120px' }}
            loading
            options={[{ value: 'lucy', label: 'Lucy' }]}
          />
          <Select
            modelValue="lucy"
            style={{ width: '120px' }}
            allowClear
            options={[{ value: 'lucy', label: 'Lucy' }]}
            placeholder="select it"
          />
        </section>
      );
    },
  }),
};

export const SizeAndModes: Story = {
  render: () => ({
    setup: () => () => (
      <section
        data-testid="select-size-story"
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          width: '100%',
        }}
      >
        <strong>Large</strong>
        <Select
          size="large"
          modelValue="a10"
          style={{ width: '200px' }}
          options={generatedOptions}
        />
        <strong>Default</strong>
        <Select
          mode="multiple"
          modelValue={['a10', 'c12']}
          placeholder="Please select"
          style={{ width: '100%' }}
          options={generatedOptions}
        />
        <strong>Small</strong>
        <Select
          mode="tags"
          size="small"
          modelValue={['a10', 'c12']}
          placeholder="Please select"
          style={{ width: '100%' }}
          options={generatedOptions}
        />
      </section>
    ),
  }),
};

export const TagsTokenization: Story = {
  render: () => ({
    setup: () => {
      const value = ref<string[]>([]);

      return () => (
        <section data-testid="select-tags-story">
          <Select
            mode="tags"
            modelValue={value.value}
            onUpdate:modelValue={(nextValue: string[]) => {
              value.value = nextValue;
            }}
            style={{ width: '100%' }}
            tokenSeparators={[',']}
            options={generatedOptions}
          />
        </section>
      );
    },
  }),
};

// CustomTokenization 复刻 upstream demo/custom-tokenization.tsx
const tokenize = (input: string): string[] => {
  const tokens: string[] = [];
  const regex = /"([^"]*)"|([^,\n]+)/g;
  let match: RegExpExecArray | null = regex.exec(input);
  while (match) {
    tokens.push((match[1] ?? match[2]).trim());
    match = regex.exec(input);
  }
  return tokens.filter(Boolean);
};

export const CustomTokenization: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="select-custom-tokenization-story">
        <Select
          mode="tags"
          style={{ width: '100%' }}
          tokenSeparators={tokenize}
          placeholder='Try paste: "San Francisco, CA", New York'
        />
      </section>
    ),
  }),
};
