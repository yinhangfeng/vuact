import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { AutoComplete, Select } from '../../src';

const meta: Meta = {
  title: 'Manual/AutoComplete',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="auto-complete-manual-story">
        <p data-testid="auto-complete-story-marker">
          AutoComplete manual coverage
        </p>
        <AutoComplete
          modelValue="杭州"
          options={[{ value: '杭州' }, { value: '上海' }]}
          placeholder="选择城市"
        />
      </section>
    ),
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

      return () => (
        <section data-testid="auto-complete-dynamic-story">
          <AutoComplete
            options={options.value}
            style={{ width: '200px' }}
            showSearch={{
              onSearch: (text: string) => {
                options.value = mockOptions(text);
              },
            }}
            placeholder="input here"
          />
          <br />
          <br />
          <AutoComplete
            modelValue={value.value}
            onUpdate:modelValue={(data: string) => {
              value.value = data;
            }}
            showSearch={{
              onSearch: (text: string) => {
                anotherOptions.value = mockOptions(text);
              },
            }}
            options={anotherOptions.value}
            style={{ width: '200px' }}
            placeholder="control mode"
          />
          <p data-testid="auto-complete-controlled-value">
            controlled value: {value.value}
          </p>
        </section>
      );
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

      return () => (
        <section data-testid="auto-complete-allow-clear-story">
          <AutoComplete
            options={options.value}
            style={{ width: '200px' }}
            showSearch={{ onSearch: updateOptions }}
            placeholder="UnClearable"
            allowClear={false}
          />
          <br />
          <br />
          <AutoComplete
            options={options.value}
            style={{ width: '200px' }}
            showSearch={{ onSearch: updateOptions }}
            placeholder="Customized clear icon"
            allowClear
          />
        </section>
      );
    },
  }),
};

export const SelectSizePairs: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="auto-complete-size-story">
        {(['small', 'middle', 'large'] as const).map((size) => (
          <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
            <span>{size}:</span>
            <Select
              modelValue="centered"
              size={size}
              style={{ width: '200px' }}
              showSearch={{ searchValue: 'centered' }}
            />
            <AutoComplete
              modelValue="centered"
              size={size}
              style={{ width: '200px' }}
            />
          </div>
        ))}
      </section>
    ),
  }),
};
