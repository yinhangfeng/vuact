// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Autocomplete, TextField } from '../../../src';

interface Film {
  id: number;
  label: string;
}

const films: Film[] = [
  { id: 1, label: 'The Shawshank Redemption' },
  { id: 2, label: 'The Godfather' },
  { id: 3, label: 'The Dark Knight' },
];

function getFilmValue(film: Film) {
  return film.id;
}

const Demo = r2v(
  function OptionValueMapping() {
    const [value, setValue] = React.useState<number | null>(2);

    return (
      <div>
        <div>{`value: ${value ?? 'null'}`}</div>
        <br />
        <Autocomplete
          options={films}
          getOptionLabel={(option) => option.label}
          getOptionValue={getFilmValue}
          value={value}
          onChange={(_event, newValue) => {
            setValue(newValue);
          }}
          sx={{ width: 300 }}
          renderInput={(params) => <TextField {...params} label="Film" />}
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

export const OptionValueMapping: Story = {
  name: 'Option Value Mapping',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
