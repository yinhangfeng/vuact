// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import {
  Button,
  FormControl,
  FormControlLabel,
  FormHelperText,
  FormLabel,
  Radio,
  RadioGroup,
} from '../../../src';

const Demo = r2v(
  function ErrorRadios() {
    const id = React.useId();
    const [value, setValue] = React.useState('');
    const [error, setError] = React.useState(false);
    const [helperText, setHelperText] = React.useState('Choose wisely');

    const handleRadioChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      setValue(event.target.value);
      setError(false);
      setHelperText('Choose wisely');
    };

    const handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
      event.preventDefault();

      if (value === 'best') {
        setHelperText('You got it!');
        setError(false);
      } else if (value === 'worst') {
        setHelperText('Sorry, wrong answer!');
        setError(true);
      } else {
        setHelperText('Please select an option.');
        setError(true);
      }
    };

    return (
      <form onSubmit={handleSubmit}>
        <FormControl
          component="fieldset"
          sx={{ m: 3 }}
          error={error}
          variant="standard"
        >
          <FormLabel component="legend" id={`${id}-label`}>
            Pop quiz: MUI is…
          </FormLabel>
          <RadioGroup
            aria-labelledby={`${id}-label`}
            name="quiz"
            value={value}
            onChange={handleRadioChange}
          >
            <FormControlLabel
              value="best"
              control={<Radio />}
              label="The best!"
            />
            <FormControlLabel
              value="worst"
              control={<Radio />}
              label="The worst."
            />
          </RadioGroup>
          <FormHelperText>{helperText}</FormHelperText>
          <Button sx={{ mt: 1, mr: 1 }} type="submit" variant="outlined">
            Check Answer
          </Button>
        </FormControl>
      </form>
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

export const ErrorRadios: Story = {
  name: 'Error Radios',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
