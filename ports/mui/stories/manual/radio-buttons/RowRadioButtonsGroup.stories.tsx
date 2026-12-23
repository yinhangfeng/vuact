// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import {
  FormControl,
  FormControlLabel,
  FormLabel,
  Radio,
  RadioGroup,
} from '../../../src';

const Demo = r2v(
  function RowRadioButtonsGroup() {
    const id = React.useId();
    return (
      <FormControl component="fieldset">
        <FormLabel component="legend" id={`${id}-label`}>
          Gender
        </FormLabel>
        <RadioGroup
          row
          aria-labelledby={`${id}-label`}
          name="row-radio-buttons-group"
        >
          <FormControlLabel value="female" control={<Radio />} label="Female" />
          <FormControlLabel value="male" control={<Radio />} label="Male" />
          <FormControlLabel value="other" control={<Radio />} label="Other" />
          <FormControlLabel
            value="disabled"
            disabled
            control={<Radio />}
            label="other"
          />
        </RadioGroup>
      </FormControl>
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

export const RowRadioButtonsGroup: Story = {
  name: 'Row Radio Buttons Group',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
