// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import {
  FormControl,
  FormControlLabel,
  FormLabel,
  Grid,
  Paper,
  Radio,
  RadioGroup,
} from '../../../src';
import { HighlightedCode } from '../../support/HighlightedCode';

import type { GridDirection } from '@mui/material/Grid';

type GridItemsAlignment =
  | 'flex-start'
  | 'center'
  | 'flex-end'
  | 'stretch'
  | 'baseline';

type GridJustification =
  | 'flex-start'
  | 'center'
  | 'flex-end'
  | 'space-between'
  | 'space-around'
  | 'space-evenly';

const Demo = r2v(
  function InteractiveGrid() {
    const [direction, setDirection] = React.useState<GridDirection>('row');
    const [justifyContent, setJustifyContent] =
      React.useState<GridJustification>('center');
    const [alignItems, setAlignItems] =
      React.useState<GridItemsAlignment>('center');

    const jsx = `
<Grid
  container
  direction="${direction}"
  sx={{
    justifyContent: "${justifyContent}",
    alignItems: "${alignItems}",
  }}
>
`;

    return (
      <Grid sx={{ flexGrow: 1 }} container>
        <Grid size={12}>
          <Grid
            container
            spacing={2}
            direction={direction}
            sx={{ alignItems, justifyContent, height: 300, pb: 2 }}
          >
            {[0, 1, 2].map((value) => (
              <Grid key={value}>
                <Paper
                  sx={(theme) => ({
                    p: 2,
                    backgroundColor: '#fff',
                    height: '100%',
                    color: 'text.secondary',
                    pt: `${(value + 1) * 10}px`,
                    pb: `${(value + 1) * 10}px`,
                    ...theme.applyStyles('dark', {
                      backgroundColor: '#1A2027',
                    }),
                  })}
                >
                  {`Cell ${value + 1}`}
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Grid>
        <Grid size={12}>
          <Paper sx={{ p: 2 }}>
            <Grid container spacing={3}>
              <Grid size={12}>
                <FormControl component="fieldset">
                  <FormLabel component="legend">direction</FormLabel>
                  <RadioGroup
                    row
                    name="direction"
                    aria-label="direction"
                    value={direction}
                    onChange={(event) => {
                      setDirection(
                        (event.target as HTMLInputElement)
                          .value as GridDirection
                      );
                    }}
                  >
                    <FormControlLabel
                      value="row"
                      control={<Radio />}
                      label="row"
                    />
                    <FormControlLabel
                      value="row-reverse"
                      control={<Radio />}
                      label="row-reverse"
                    />
                  </RadioGroup>
                </FormControl>
              </Grid>
              <Grid size={12}>
                <FormControl component="fieldset">
                  <FormLabel component="legend">justifyContent</FormLabel>
                  <RadioGroup
                    row
                    name="justifyContent"
                    aria-label="justifyContent"
                    value={justifyContent}
                    onChange={(event) => {
                      setJustifyContent(
                        (event.target as HTMLInputElement)
                          .value as GridJustification
                      );
                    }}
                  >
                    <FormControlLabel
                      value="flex-start"
                      control={<Radio />}
                      label="flex-start"
                    />
                    <FormControlLabel
                      value="center"
                      control={<Radio />}
                      label="center"
                    />
                    <FormControlLabel
                      value="flex-end"
                      control={<Radio />}
                      label="flex-end"
                    />
                    <FormControlLabel
                      value="space-between"
                      control={<Radio />}
                      label="space-between"
                    />
                    <FormControlLabel
                      value="space-around"
                      control={<Radio />}
                      label="space-around"
                    />
                    <FormControlLabel
                      value="space-evenly"
                      control={<Radio />}
                      label="space-evenly"
                    />
                  </RadioGroup>
                </FormControl>
              </Grid>
              <Grid size={12}>
                <FormControl component="fieldset">
                  <FormLabel component="legend">alignItems</FormLabel>
                  <RadioGroup
                    row
                    name="alignItems"
                    aria-label="align items"
                    value={alignItems}
                    onChange={(event) => {
                      setAlignItems(
                        (event.target as HTMLInputElement)
                          .value as GridItemsAlignment
                      );
                    }}
                  >
                    <FormControlLabel
                      value="flex-start"
                      control={<Radio />}
                      label="flex-start"
                    />
                    <FormControlLabel
                      value="center"
                      control={<Radio />}
                      label="center"
                    />
                    <FormControlLabel
                      value="flex-end"
                      control={<Radio />}
                      label="flex-end"
                    />
                    <FormControlLabel
                      value="stretch"
                      control={<Radio />}
                      label="stretch"
                    />
                    <FormControlLabel
                      value="baseline"
                      control={<Radio />}
                      label="baseline"
                    />
                  </RadioGroup>
                </FormControl>
              </Grid>
            </Grid>
          </Paper>
        </Grid>
        <Grid size={12}>
          <HighlightedCode code={jsx} language="jsx" />
        </Grid>
      </Grid>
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

export const InteractiveGrid: Story = {
  name: 'Interactive Grid',
  parameters: { layout: 'fullscreen', muiDemo: { bg: true } },
  render: () => ({ setup: () => () => <Demo /> }),
};
