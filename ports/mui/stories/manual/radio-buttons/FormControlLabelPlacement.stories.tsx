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
  function FormControlLabelPlacement() {
    const id = React.useId();
    return (
      <FormControl component="fieldset">
        <FormLabel component="legend" id={`${id}-label`}>
          Label placement
        </FormLabel>
        <RadioGroup
          row
          aria-labelledby={`${id}-label`}
          name="position"
          defaultValue="top"
        >
          <FormControlLabel
            value="bottom"
            control={<Radio />}
            label="Bottom"
            labelPlacement="bottom"
          />
          <FormControlLabel value="end" control={<Radio />} label="End" />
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

export const FormControlLabelPlacement: Story = {
  name: 'Form Control Label Placement',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
