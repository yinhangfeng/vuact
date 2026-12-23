// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { usePagination } from '../../../src';
import { styled, vueElementRef } from '../../support/mui-support';

const count = 10;

const List = styled('ul')({
  listStyle: 'none',
  padding: 0,
  margin: 0,
  display: 'flex',
});

const Demo = r2v(
  function UsePagination() {
    const firstPageRef = React.useRef<HTMLButtonElement>(null);
    const lastPageRef = React.useRef<HTMLButtonElement>(null);

    const { items } = usePagination({
      count,
    });

    return (
      <nav>
        <List>
          {items.map(({ page, type, selected, onClick, ...item }, index) => {
            let children = null;

            if (type === 'start-ellipsis' || type === 'end-ellipsis') {
              children = '…';
            } else if (type === 'page') {
              let pageRef;

              if (page === 1) {
                pageRef = firstPageRef;
              } else if (page === count) {
                pageRef = lastPageRef;
              }

              children = (
                <button
                  type="button"
                  ref={vueElementRef(pageRef)}
                  style={{
                    fontWeight: selected ? 'bold' : undefined,
                  }}
                  {...item}
                  onClick={onClick}
                >
                  {page}
                </button>
              );
            } else {
              children = (
                <button
                  type="button"
                  {...item}
                  onClick={(event) => {
                    let focusTarget: typeof firstPageRef | undefined;

                    if (type === 'previous' && page === 1) {
                      focusTarget = firstPageRef;
                    } else if (type === 'next' && page === count) {
                      focusTarget = lastPageRef;
                    }

                    const shouldMoveFocus =
                      event.currentTarget.ownerDocument.activeElement ===
                      event.currentTarget;

                    onClick(event);

                    if (shouldMoveFocus) {
                      focusTarget?.current?.focus();
                    }
                  }}
                >
                  {type}
                </button>
              );
            }

            return <li key={index}>{children}</li>;
          })}
        </List>
      </nav>
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const meta = {
  title: 'Components/Navigation/Pagination',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The Pagination component enables the user to select a specific page from a range of pages.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const UsePagination: Story = {
  name: 'Use Pagination',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
