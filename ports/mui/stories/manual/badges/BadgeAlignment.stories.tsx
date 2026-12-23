// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import {
  Badge,
  Box,
  FormControl,
  FormControlLabel,
  FormLabel,
  IconButton,
  Radio,
  RadioGroup,
} from '../../../src';
import { HighlightedCode } from '../../support/HighlightedCode';
import { MailIcon } from '../../support/mui-icons';

type BadgeVerticalOrigin = 'top' | 'bottom';
type BadgeHorizontalOrigin = 'right' | 'left';

const Demo = r2v(
  function BadgeAlignment() {
    const [horizontal, setHorizontal] =
      React.useState<BadgeHorizontalOrigin>('right');
    const [vertical, setVertical] = React.useState<BadgeVerticalOrigin>('top');

    const handleHorizontalChange = (
      event: React.ChangeEvent<HTMLInputElement>
    ) => {
      setHorizontal(event.target.value as BadgeHorizontalOrigin);
    };

    const handleVerticalChange = (
      event: React.ChangeEvent<HTMLInputElement>
    ) => {
      setVertical(event.target.value as BadgeVerticalOrigin);
    };

    const jsx = `
<IconButton aria-label="show 12 unread messages">
  <Badge
    badgeContent={12}
    color="secondary"
    anchorOrigin={{
      vertical: '${vertical}',
      horizontal: '${horizontal}',
    }}
  >
    <MailIcon />
  </Badge>
</IconButton>
`;

    return (
      <Box sx={{ width: '100%' }}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            '& fieldset': {
              margin: 3,
            },
          }}
        >
          <FormControl component="fieldset">
            <FormLabel component="legend">Vertical</FormLabel>
            <RadioGroup
              name="vertical"
              value={vertical}
              onChange={handleVerticalChange}
            >
              <FormControlLabel value="top" control={<Radio />} label="Top" />
              <FormControlLabel
                value="bottom"
                control={<Radio />}
                label="Bottom"
              />
            </RadioGroup>
          </FormControl>
          <FormControl component="fieldset">
            <FormLabel component="legend">Horizontal</FormLabel>
            <RadioGroup
              name="horizontal"
              value={horizontal}
              onChange={handleHorizontalChange}
            >
              <FormControlLabel
                value="right"
                control={<Radio />}
                label="Right"
              />
              <FormControlLabel value="left" control={<Radio />} label="Left" />
            </RadioGroup>
          </FormControl>
        </Box>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            color: 'action.active',
            '& > *': {
              margin: 2,
            },
          }}
        >
          <IconButton aria-label="show unread messages">
            <Badge
              color="secondary"
              variant="dot"
              anchorOrigin={{
                horizontal,
                vertical,
              }}
            >
              <MailIcon />
            </Badge>
          </IconButton>
          <IconButton aria-label="show 1 unread message">
            <Badge
              color="secondary"
              badgeContent={1}
              anchorOrigin={{
                horizontal,
                vertical,
              }}
            >
              <MailIcon />
            </Badge>
          </IconButton>
          <IconButton aria-label="show 12 unread messages">
            <Badge
              color="secondary"
              badgeContent={12}
              anchorOrigin={{
                horizontal,
                vertical,
              }}
            >
              <MailIcon />
            </Badge>
          </IconButton>
          <IconButton aria-label="show more than 99 unread messages">
            <Badge
              color="secondary"
              badgeContent={123}
              anchorOrigin={{
                horizontal,
                vertical,
              }}
            >
              <MailIcon />
            </Badge>
          </IconButton>
          <IconButton aria-label="show more than 999 unread messages">
            <Badge
              color="secondary"
              max={999}
              badgeContent={1337}
              anchorOrigin={{
                horizontal,
                vertical,
              }}
            >
              <MailIcon />
            </Badge>
          </IconButton>
        </Box>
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
  title: 'Components/Data Display/Badge',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Badge generates a small badge to the top-right of its child(ren).',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const BadgeAlignment: Story = {
  name: 'Badge Alignment',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
