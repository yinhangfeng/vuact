// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, Button, FormControlLabel, Switch } from '../../../src';
import { SaveIcon, SendIcon } from '../../support/mui-icons';

const Demo = r2v(
  function LoadingButtonsTransition() {
    const [loading, setLoading] = React.useState(true);
    function handleClick() {
      setLoading(true);
    }

    return (
      <div>
        <FormControlLabel
          sx={{ display: 'block' }}
          control={
            <Switch
              checked={loading}
              onChange={() => setLoading(!loading)}
              name="loading"
              color="primary"
            />
          }
          label="Loading"
        />
        <Box sx={{ '& > button': { m: 1 } }}>
          <Button
            size="small"
            onClick={handleClick}
            loading={loading}
            variant="outlined"
            disabled
          >
            Disabled
          </Button>
          <Button
            size="small"
            onClick={handleClick}
            loading={loading}
            loadingIndicator="Loading…"
            variant="outlined"
          >
            Fetch data
          </Button>
          <Button
            size="small"
            onClick={handleClick}
            endIcon={<SendIcon />}
            loading={loading}
            loadingPosition="end"
            variant="contained"
          >
            Send
          </Button>
          <Button
            size="small"
            color="secondary"
            onClick={handleClick}
            loading={loading}
            loadingPosition="start"
            startIcon={<SaveIcon />}
            variant="contained"
          >
            Save
          </Button>
        </Box>
        <Box sx={{ '& > button': { m: 1 } }}>
          <Button
            onClick={handleClick}
            loading={loading}
            variant="outlined"
            disabled
          >
            Disabled
          </Button>
          <Button
            onClick={handleClick}
            loading={loading}
            loadingIndicator="Loading…"
            variant="outlined"
          >
            Fetch data
          </Button>
          <Button
            onClick={handleClick}
            endIcon={<SendIcon />}
            loading={loading}
            loadingPosition="end"
            variant="contained"
          >
            Send
          </Button>
          <Button
            color="secondary"
            onClick={handleClick}
            loading={loading}
            loadingPosition="start"
            startIcon={<SaveIcon />}
            variant="contained"
          >
            Save
          </Button>
        </Box>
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
  title: 'Components/Inputs/Button',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Buttons allow users to take actions, and make choices, with a single tap.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const LoadingButtonsTransition: Story = {
  name: 'Loading Buttons Transition',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
