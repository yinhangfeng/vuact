// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Autocomplete } from '../../../src';
import { vueElementRef } from '../../support/mui-support';

const options = ['Option 1', 'Option 2'];

const Demo = r2v(
  function CustomInputAutocomplete() {
    return (
      <label>
        Value:{' '}
        <Autocomplete
          sx={(theme) => ({
            display: 'inline-block',
            '& input': {
              width: 200,
              bgcolor: 'background.paper',
              color: theme.palette.getContrastText(
                theme.palette.background.paper
              ),
            },
          })}
          id="custom-input-demo"
          options={options}
          renderInput={(params) => (
            <div ref={vueElementRef(params.slotProps.input.ref)}>
              <input type="text" {...params.slotProps.htmlInput} />
            </div>
          )}
        />
      </label>
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const meta = {
  title: 'Components/Inputs/Autocomplete',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The autocomplete is a normal text input enhanced by a panel of suggested options.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const CustomInputAutocomplete: Story = {
  name: 'Custom Input Autocomplete',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
