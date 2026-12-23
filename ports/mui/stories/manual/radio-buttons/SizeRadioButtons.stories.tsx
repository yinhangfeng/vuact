// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Radio } from '../../../src';

const Demo = r2v(
  function SizeRadioButtons() {
    const [selectedValue, setSelectedValue] = React.useState('a');
    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      setSelectedValue(event.target.value);
    };

    const controlProps = (item: string) => ({
      checked: selectedValue === item,
      onChange: handleChange,
      value: item,
      name: 'size-radio-button-demo',
      slotProps: { input: { 'aria-label': item } },
    });

    return (
      <div>
        <Radio {...controlProps('a')} size="small" />
        <Radio {...controlProps('b')} />
        <Radio
          {...controlProps('c')}
          sx={{
            '& .MuiSvgIcon-root': {
              fontSize: 28,
            },
          }}
        />
      </div>
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const meta = {
  title: 'Components/Inputs/Radio Group',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The Radio Group allows the user to select one option from a set.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const SizeRadioButtons: Story = {
  name: 'Size Radio Buttons',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
