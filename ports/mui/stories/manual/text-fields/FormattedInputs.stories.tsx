// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { FormControl, Input, InputLabel, Stack, TextField } from '../../../src';

import { IMaskInput as __r2v_IMaskInput } from 'react-imask';
import { NumericFormat as __r2v_NumericFormat } from 'react-number-format';
const IMaskInput = r2v(__r2v_IMaskInput, {
  slotsTransformConfig: {
    default: { transformVNode: true, unwrapSingle: true },
  },
}) as any;
const NumericFormat = r2v(__r2v_NumericFormat, {
  slotsTransformConfig: {
    default: { transformVNode: true, unwrapSingle: true },
  },
}) as any;

interface CustomProps {
  onChange: (event: { target: { name: string; value: string } }) => void;
  name: string;
}

const TextMaskCustom = r2v(
  React.forwardRef<HTMLInputElement, CustomProps>(
    function TextMaskCustom(props, ref) {
      const { onChange, ...other } = props;
      return (
        <IMaskInput
          {...other}
          mask="(#00) 000-0000"
          definitions={{
            '#': /[1-9]/,
          }}
          inputRef={ref}
          onAccept={(value: any) =>
            onChange({ target: { name: props.name, value } })
          }
          overwrite
        />
      );
    }
  ) as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const Demo = r2v(
  function FormattedInputs() {
    const id = React.useId();
    const [values, setValues] = React.useState({
      textmask: '(100) 000-0000',
      numberformat: '1320',
    });

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      setValues({
        ...values,
        [event.target.name]: event.target.value,
      });
    };

    return (
      <Stack direction="row" spacing={2}>
        <FormControl variant="standard">
          <InputLabel htmlFor={`${id}-input`}>react-imask</InputLabel>
          <Input
            value={values.textmask}
            onChange={handleChange}
            name="textmask"
            id={`${id}-input`}
            inputComponent={TextMaskCustom as any}
          />
        </FormControl>
        <NumericFormat
          value={values.numberformat}
          onChange={handleChange}
          customInput={TextField}
          thousandSeparator
          valueIsNumericString
          prefix="$"
          variant="standard"
          label="react-number-format"
        />
      </Stack>
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const meta = {
  title: 'Components/Inputs/Text Field',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: { component: 'Text Fields let users enter and edit text.' },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const FormattedInputs: Story = {
  name: 'Formatted Inputs',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
