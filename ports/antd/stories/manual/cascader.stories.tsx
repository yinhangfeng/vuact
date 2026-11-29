import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { Cascader } from '../../src';

const meta: Meta = {
  title: 'Manual/Cascader',
};

export default meta;

type Story = StoryObj;

const options = [
  {
    value: 'zhejiang',
    label: 'Zhejiang',
    children: [
      {
        value: 'hangzhou',
        label: 'Hangzhou',
        children: [{ value: 'xihu', label: 'West Lake' }],
      },
    ],
  },
  {
    value: 'jiangsu',
    label: 'Jiangsu',
    children: [
      {
        value: 'nanjing',
        label: 'Nanjing',
        children: [{ value: 'zhonghuamen', label: 'Zhong Hua Men' }],
      },
    ],
  },
];

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="cascader-manual-story">
        <p data-testid="cascader-story-marker">Cascader manual coverage</p>
        <Cascader options={options} placeholder="选择地区" />
      </section>
    ),
  }),
};

export const OptionsTree: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="cascader-options-story">
        <Cascader options={options} placeholder="Please select" />
        <p data-testid="cascader-options-summary">
          Zhejiang / Hangzhou / West Lake
        </p>
      </section>
    ),
  }),
};

export const SizeVariants: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="cascader-size-story">
        <p>large</p>
        <Cascader size="large" options={options} />
        <br />
        <p>middle</p>
        <Cascader options={options} />
        <br />
        <p>small</p>
        <Cascader size="small" options={options} />
      </section>
    ),
  }),
};

export const DefaultValue: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="cascader-default-story">
        <Cascader
          defaultValue={['zhejiang', 'hangzhou', 'xihu']}
          options={options}
        />
        <p>Zhejiang / Hangzhou / West Lake</p>
      </section>
    ),
  }),
};

export const ChangeOnSelect: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="cascader-change-story">
        <p>changeOnSelect enabled</p>
        <Cascader options={options} changeOnSelect />
      </section>
    ),
  }),
};
