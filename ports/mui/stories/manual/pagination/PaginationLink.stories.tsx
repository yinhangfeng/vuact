// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Pagination, PaginationItem } from '../../../src';

import {
  MemoryRouter as __r2v_MemoryRouter,
  Route as __r2v_Route,
  Routes as __r2v_Routes,
  Link,
  useLocation,
} from 'react-router';
const MemoryRouter = r2v(__r2v_MemoryRouter, {
  slotsTransformConfig: {
    default: { transformVNode: true, unwrapSingle: true },
  },
}) as any;
const Route = r2v(__r2v_Route, {
  slotsTransformConfig: {
    default: { transformVNode: true, unwrapSingle: true },
  },
}) as any;
const Routes = r2v(__r2v_Routes, {
  slotsTransformConfig: {
    default: { transformVNode: true, unwrapSingle: true },
  },
}) as any;

const Content = r2v(
  function Content() {
    const location = useLocation();
    const query = new URLSearchParams(location.search);
    const page = parseInt(query.get('page') || '1', 10);
    return (
      <Pagination
        page={page}
        count={10}
        renderItem={(item) => (
          <PaginationItem
            component={Link}
            to={`/inbox${item.page === 1 ? '' : `?page=${item.page}`}`}
            {...item}
          />
        )}
      />
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const Demo = r2v(
  function PaginationLink() {
    return (
      <MemoryRouter initialEntries={['/inbox']} initialIndex={0}>
        <Routes>
          <Route path="*" element={<Content />} />
        </Routes>
      </MemoryRouter>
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

export const PaginationLink: Story = {
  name: 'Pagination Link',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
