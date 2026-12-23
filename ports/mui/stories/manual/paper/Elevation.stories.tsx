// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, createTheme, Grid, Paper } from '../../../src';
import { styled, ThemeProvider } from '../../support/mui-support';

const Item = styled(Paper)(({ theme }) => ({
  ...theme.typography.body2,
  textAlign: 'center',
  color: theme.palette.text.secondary,
  height: 60,
  lineHeight: '60px',
}));

const darkTheme = createTheme({ palette: { mode: 'dark' } });
const lightTheme = createTheme({ palette: { mode: 'light' } });

const Demo = r2v(
  function Elevation() {
    return (
      <Box sx={{ flexGrow: 1 }}>
        <Grid container spacing={2}>
          {[lightTheme, darkTheme].map((theme, index) => (
            <Grid key={index} size={6}>
              <ThemeProvider theme={theme}>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    bgcolor: 'background.default',
                    display: 'grid',
                    gridTemplateColumns: { md: '1fr 1fr' },
                    gap: 2,
                  }}
                >
                  {[0, 1, 2, 3, 4, 6, 8, 12, 16, 24].map((elevation) => (
                    <Item key={elevation} elevation={elevation}>
                      {`elevation=${elevation}`}
                    </Item>
                  ))}
                </Box>
              </ThemeProvider>
            </Grid>
          ))}
        </Grid>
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
  title: 'Components/Surfaces/Paper',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The Paper component is a container for displaying content on an elevated surface.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Elevation: Story = {
  name: 'Elevation',
  parameters: { layout: 'fullscreen', muiDemo: { bg: 'outlined' } },
  render: () => ({ setup: () => () => <Demo /> }),
};
