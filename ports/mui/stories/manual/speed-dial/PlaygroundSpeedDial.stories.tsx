// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import {
  Box,
  FormControl,
  FormControlLabel,
  FormLabel,
  Radio,
  RadioGroup,
  SpeedDial,
  SpeedDialAction,
  SpeedDialIcon,
  Switch,
} from '../../../src';
import { styled } from '../../support/mui-support';
import {
  FileCopyOutlinedIcon as FileCopyIcon,
  PrintIcon,
  SaveIcon,
  ShareIcon,
} from '../../support/mui-icons';

import type { SpeedDialProps } from '@mui/material/SpeedDial';

const StyledSpeedDial = styled(SpeedDial)(({ theme }) => ({
  position: 'absolute',
  '&.MuiSpeedDial-directionUp, &.MuiSpeedDial-directionLeft': {
    bottom: theme.spacing(2),
    right: theme.spacing(2),
  },
  '&.MuiSpeedDial-directionDown, &.MuiSpeedDial-directionRight': {
    top: theme.spacing(2),
    left: theme.spacing(2),
  },
}));

const actions = [
  { icon: <FileCopyIcon />, name: 'Copy' },
  { icon: <SaveIcon />, name: 'Save' },
  { icon: <PrintIcon />, name: 'Print' },
  { icon: <ShareIcon />, name: 'Share' },
];

const Demo = r2v(
  function PlaygroundSpeedDial() {
    const [direction, setDirection] =
      React.useState<SpeedDialProps['direction']>('up');
    const [hidden, setHidden] = React.useState(false);

    const handleDirectionChange = (
      event: React.ChangeEvent<HTMLInputElement>
    ) => {
      setDirection(
        (event.target as HTMLInputElement).value as SpeedDialProps['direction']
      );
    };

    const handleHiddenChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      setHidden(event.target.checked);
    };

    return (
      <Box sx={{ transform: 'translateZ(0px)', flexGrow: 1 }}>
        <FormControlLabel
          control={
            <Switch
              checked={hidden}
              onChange={handleHiddenChange}
              color="primary"
            />
          }
          label="Hidden"
        />
        <FormControl component="fieldset" sx={{ mt: 1, display: 'flex' }}>
          <FormLabel component="legend">Direction</FormLabel>
          <RadioGroup
            aria-label="direction"
            name="direction"
            value={direction}
            onChange={handleDirectionChange}
            row
          >
            <FormControlLabel value="up" control={<Radio />} label="Up" />
            <FormControlLabel value="right" control={<Radio />} label="Right" />
            <FormControlLabel value="down" control={<Radio />} label="Down" />
            <FormControlLabel value="left" control={<Radio />} label="Left" />
          </RadioGroup>
        </FormControl>
        <Box sx={{ position: 'relative', mt: 3, height: 320 }}>
          <StyledSpeedDial
            ariaLabel="SpeedDial playground example"
            hidden={hidden}
            icon={<SpeedDialIcon />}
            direction={direction}
          >
            {actions.map((action) => (
              <SpeedDialAction
                key={action.name}
                icon={action.icon}
                slotProps={{
                  tooltip: {
                    title: action.name,
                  },
                }}
              />
            ))}
          </StyledSpeedDial>
        </Box>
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
  title: 'Components/Navigation/Speed Dial',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'When pressed, a floating action button can display three to six related actions in the form of a Speed Dial.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const PlaygroundSpeedDial: Story = {
  name: 'Playground Speed Dial',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
