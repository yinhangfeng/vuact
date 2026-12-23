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
  function ControlledRadioButtonsGroup() {
    const id = React.useId();
    const [value, setValue] = React.useState('female');

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      setValue((event.target as HTMLInputElement).value);
    };

    return (
      <FormControl component="fieldset">
        <FormLabel component="legend" id={`${id}-label`}>
          Gender
        </FormLabel>
        <RadioGroup
          aria-labelledby={`${id}-label`}
          name="controlled-radio-buttons-group"
          value={value}
          onChange={handleChange}
        >
          <FormControlLabel value="female" control={<Radio />} label="Female" />
          <FormControlLabel value="male" control={<Radio />} label="Male" />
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

export const ControlledRadioButtonsGroup: Story = {
  name: 'Controlled Radio Buttons Group',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
