// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Rating } from '../../../src';
import { styled } from '../../support/mui-support';
import {
  SentimentDissatisfiedIcon,
  SentimentSatisfiedAltOutlinedIcon as SentimentSatisfiedAltIcon,
  SentimentSatisfiedIcon,
  SentimentVeryDissatisfiedIcon,
  SentimentVerySatisfiedIcon,
} from '../../support/mui-icons';

import type { IconContainerProps } from '@mui/material/Rating';

const StyledRating = styled(Rating)(({ theme }) => ({
  '& .MuiRating-iconEmpty .MuiSvgIcon-root': {
    color: (theme.vars || theme).palette.action.disabled,
  },
}));

const customIcons: {
  [index: string]: {
    icon: React.ReactElement<unknown>;
    label: string;
  };
} = {
  1: {
    icon: <SentimentVeryDissatisfiedIcon color="error" />,
    label: 'Very Dissatisfied',
  },
  2: {
    icon: <SentimentDissatisfiedIcon color="error" />,
    label: 'Dissatisfied',
  },
  3: {
    icon: <SentimentSatisfiedIcon color="warning" />,
    label: 'Neutral',
  },
  4: {
    icon: <SentimentSatisfiedAltIcon color="success" />,
    label: 'Satisfied',
  },
  5: {
    icon: <SentimentVerySatisfiedIcon color="success" />,
    label: 'Very Satisfied',
  },
};

const IconContainer = r2v(
  function IconContainer(props: IconContainerProps) {
    const { value, ...other } = props;
    return <span {...other}>{customIcons[value].icon}</span>;
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const Demo = r2v(
  function RadioGroupRating() {
    return (
      <StyledRating
        name="highlight-selected-only"
        defaultValue={2}
        getLabelText={(value: number) => customIcons[value].label}
        slotProps={{ icon: { component: IconContainer } }}
        highlightSelectedOnly
      />
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const meta = {
  title: 'Components/Inputs/Rating',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          "Ratings provide insight regarding others' opinions and experiences, and can allow the user to submit a rating of their own.",
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const RadioGroupRating: Story = {
  name: 'Radio Group Rating',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
