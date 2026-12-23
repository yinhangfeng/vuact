// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import {
  Box,
  FormControl,
  FormControlLabel,
  FormLabel,
  Grid,
  Paper,
  Radio,
  RadioGroup,
} from '../../../src';
import { HighlightedCode } from '../../support/HighlightedCode';

const Demo = r2v(
  function SpacingGrid() {
    const [spacing, setSpacing] = React.useState(2);

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      setSpacing(Number((event.target as HTMLInputElement).value));
    };

    const jsx = `
<Grid container spacing={${spacing}}>
`;

    return (
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
          pt: 2,
          '&& pre': { margin: 0 },
        }}
      >
        <Grid container sx={{ justifyContent: 'center' }} spacing={spacing}>
          {[0, 1, 2].map((value) => (
            <Grid key={value}>
              <Paper
                sx={(theme) => ({
                  height: 140,
                  width: 100,
                  backgroundColor: '#fff',
                  ...theme.applyStyles('dark', {
                    backgroundColor: '#1A2027',
                  }),
                })}
              />
            </Grid>
          ))}
        </Grid>
        <Paper sx={{ p: 2 }}>
          <FormControl component="fieldset">
            <FormLabel component="legend">spacing</FormLabel>
            <RadioGroup
              name="spacing"
              aria-label="spacing"
              value={spacing.toString()}
              onChange={handleChange}
              row
            >
              {[0, 0.5, 1, 2, 3, 4, 8, 12].map((value) => (
                <FormControlLabel
                  key={value}
                  value={value.toString()}
                  control={<Radio />}
                  label={value.toString()}
                />
              ))}
            </RadioGroup>
          </FormControl>
        </Paper>
        <HighlightedCode code={jsx} language="jsx" />
      </Box>
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const meta = {
  title: 'Components/Layout/Grid',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The responsive layout grid adapts to screen size and orientation, ensuring consistency across layouts.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const SpacingGrid: Story = {
  name: 'Spacing Grid',
  parameters: { layout: 'fullscreen', muiDemo: { bg: true } },
  render: () => ({ setup: () => () => <Demo /> }),
};
