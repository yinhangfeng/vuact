// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import {
  Autocomplete,
  autocompleteClasses,
  ListSubheader,
  Popper,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from '../../../src';
import { styled, vueElementRef } from '../../support/mui-support';

import type { AutocompleteHighlightChangeReason } from '@mui/material/useAutocomplete';

import type { RowComponentProps, ListImperativeAPI } from 'react-window';
import { List as __r2v_List, useListRef } from 'react-window';
const List = r2v(__r2v_List, {
  slotsTransformConfig: {
    default: { transformVNode: true, unwrapSingle: true },
  },
}) as any;

const LISTBOX_PADDING = 8; // px

type ItemData = Array<
  | {
      key: number;
      group: string;
      children: React.ReactNode;
    }
  | [React.ReactElement, string, number]
>;

const RowComponent = r2v(
  function RowComponent({
    index,
    itemData,
    optionCount,
    style,
  }: RowComponentProps & {
    itemData: ItemData;
    optionCount: number;
  }) {
    const dataSet = itemData[index];
    // Rows are absolutely positioned, so offset them by the List's top padding
    const inlineStyle = { ...style, top: LISTBOX_PADDING };

    if ('group' in dataSet) {
      return (
        <ListSubheader key={dataSet.key} component="div" style={inlineStyle}>
          {dataSet.group}
        </ListSubheader>
      );
    }

    const { key, ...optionProps } = dataSet[0];

    // Only some options are rendered, so expose the position within all options
    return (
      <Typography
        key={key}
        component="li"
        {...optionProps}
        aria-posinset={dataSet[2] + 1}
        aria-setsize={optionCount}
        noWrap
        style={inlineStyle}
      >
        {`#${dataSet[2] + 1} - ${dataSet[1]}`}
      </Typography>
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

// Adapter for react-window v2
const ListboxComponent = r2v(
  React.forwardRef<
    HTMLDivElement,
    React.HTMLAttributes<HTMLElement> & {
      internalListRef: React.Ref<ListImperativeAPI>;
      onItemsBuilt: (optionIndexMap: Map<string, number>) => void;
    }
  >(function ListboxComponent(props, ref) {
    const { children, internalListRef, onItemsBuilt, ...other } = props;
    const itemData: ItemData = [];
    const optionIndexMap = React.useMemo(() => new Map<string, number>(), []);

    (children as ItemData).forEach((item) => {
      itemData.push(item);
      if ('children' in item && Array.isArray(item.children)) {
        itemData.push(...item.children);
      }
    });

    // Map option values to their indices in the flattened array
    itemData.forEach((item, index) => {
      if (Array.isArray(item) && item[1]) {
        optionIndexMap.set(item[1], index);
      }
    });

    React.useEffect(() => {
      if (onItemsBuilt) {
        onItemsBuilt(optionIndexMap);
      }
    }, [onItemsBuilt, optionIndexMap]);

    const theme = useTheme();
    const smUp = useMediaQuery(theme.breakpoints.up('sm'), {
      noSsr: true,
    });
    const itemCount = itemData.length;
    const itemSize = smUp ? 36 : 48;

    const getChildSize = (child: ItemData[number]) => {
      if (child.hasOwnProperty('group')) {
        return 48;
      }
      return itemSize;
    };

    const getHeight = () => {
      if (itemCount > 8) {
        return 8 * itemSize;
      }
      return itemData.map(getChildSize).reduce((a, b) => a + b, 0);
    };

    // Separate className for List, other props for wrapper div (ARIA, handlers)
    const { className, style, ...otherProps } = other;

    return (
      <div ref={vueElementRef(ref)} {...otherProps}>
        <List
          className={className}
          listRef={internalListRef}
          key={itemCount}
          rowCount={itemCount}
          rowHeight={(index) => getChildSize(itemData[index])}
          rowComponent={RowComponent}
          rowProps={{
            itemData,
            optionCount: itemData.filter(Array.isArray).length,
          }}
          style={{
            height: getHeight(),
            width: '100%',
          }}
          overscanCount={5}
          tagName="ul"
          role="presentation"
        />
      </div>
    );
  }) as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

function random(length: number) {
  const characters =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';

  for (let i = 0; i < length; i += 1) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }

  return result;
}

const StyledPopper = styled(Popper)({
  [`& .${autocompleteClasses.listbox}`]: {
    // react-window scrolls within the List's style height, so the padding must not be part of it
    boxSizing: 'content-box',
    padding: `${LISTBOX_PADDING}px 0`,
  },
});

const OPTIONS = Array.from(new Array(10000))
  .map(() => random(10 + Math.ceil(Math.random() * 20)))
  .sort((a: string, b: string) =>
    a.toUpperCase().localeCompare(b.toUpperCase())
  );

const Demo = r2v(
  function Virtualize() {
    // Use react-window v2's useListRef hook for imperative API access
    const internalListRef = useListRef(null);
    const optionIndexMapRef = React.useRef<Map<string, number>>(new Map());

    const handleItemsBuilt = React.useCallback(
      (optionIndexMap: Map<string, number>) => {
        optionIndexMapRef.current = optionIndexMap;
      },
      []
    );

    // Handle keyboard navigation by scrolling to highlighted option
    // (like the non-virtualized listbox, mouse and touch highlights don't scroll)
    const handleHighlightChange = (
      event: React.SyntheticEvent,
      option: string | null,
      reason: AutocompleteHighlightChangeReason
    ) => {
      if (reason === 'keyboard' && option && internalListRef.current) {
        const index = optionIndexMapRef.current.get(option);
        if (index !== undefined) {
          internalListRef.current.scrollToRow({ index, align: 'auto' });
        }
      }
    };

    return (
      <Autocomplete
        sx={{ width: 300 }}
        disableListWrap
        options={OPTIONS}
        groupBy={(option) => option[0].toUpperCase()}
        renderInput={(params) => (
          <TextField {...params} label="10,000 options" />
        )}
        renderOption={(props, option, state) =>
          [props, option, state.index] as React.ReactNode
        }
        renderGroup={(params) => params as any}
        onHighlightChange={handleHighlightChange}
        slots={{
          popper: StyledPopper,
        }}
        slotProps={{
          listbox: {
            component: ListboxComponent,
            internalListRef,
            onItemsBuilt: handleItemsBuilt,
          } as any,
        }}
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

export const Virtualize: Story = {
  name: 'Virtualize',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
