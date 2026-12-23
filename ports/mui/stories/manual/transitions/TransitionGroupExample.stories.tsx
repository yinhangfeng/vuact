// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import {
  Button,
  Collapse,
  IconButton,
  List,
  ListItem,
  ListItemText,
} from '../../../src';
import { DeleteIcon } from '../../support/mui-icons';

import { TransitionGroup as __r2v_TransitionGroup } from 'react-transition-group';
const TransitionGroup = r2v(__r2v_TransitionGroup, {
  slotsTransformConfig: {
    default: { transformVNode: true, unwrapSingle: true },
  },
}) as any;

const FRUITS = [
  '🍏 Apple',
  '🍌 Banana',
  '🍍 Pineapple',
  '🥥 Coconut',
  '🍉 Watermelon',
];

interface RenderItemOptions {
  item: string;
  handleRemoveFruit: (item: string) => void;
}

function renderItem({ item, handleRemoveFruit }: RenderItemOptions) {
  return (
    <ListItem
      secondaryAction={
        <IconButton
          edge="end"
          aria-label="delete"
          title="Delete"
          onClick={() => handleRemoveFruit(item)}
        >
          <DeleteIcon />
        </IconButton>
      }
    >
      <ListItemText primary={item} />
    </ListItem>
  );
}

const Demo = r2v(
  function TransitionGroupExample() {
    const [fruitsInBasket, setFruitsInBasket] = React.useState(
      FRUITS.slice(0, 3)
    );

    const handleAddFruit = () => {
      const nextHiddenItem = FRUITS.find((i) => !fruitsInBasket.includes(i));
      if (nextHiddenItem) {
        setFruitsInBasket((prev) => [nextHiddenItem, ...prev]);
      }
    };

    const handleRemoveFruit = (item: string) => {
      setFruitsInBasket((prev) => [...prev.filter((i) => i !== item)]);
    };

    const addFruitButton = (
      <Button
        variant="contained"
        disabled={fruitsInBasket.length >= FRUITS.length}
        onClick={handleAddFruit}
      >
        Add fruit to basket
      </Button>
    );

    return (
      <div>
        {addFruitButton}
        <List sx={{ mt: 1 }}>
          <TransitionGroup>
            {fruitsInBasket.map((item) => (
              <Collapse key={item}>
                {renderItem({ item, handleRemoveFruit })}
              </Collapse>
            ))}
          </TransitionGroup>
        </List>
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
  title: 'Components/Utils/Transitions',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Transitions help to make a UI expressive and easy to use.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const TransitionGroupExample: Story = {
  name: 'Transition Group Example',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
