// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, Portal } from '../../../src';
import { vueElementRef } from '../../support/mui-support';

const Demo = r2v(
  function SimplePortal() {
    const [show, setShow] = React.useState(false);
    const container = React.useRef(null);

    const handleClick = () => {
      setShow(!show);
    };

    return (
      <div>
        <button type="button" onClick={handleClick}>
          {show ? 'Unmount children' : 'Mount children'}
        </button>
        <Box sx={{ p: 1, my: 1, border: '1px solid' }}>
          It looks like I will render here.
          {show ? (
            <Portal container={() => container.current!}>
              <span>But I actually render here!</span>
            </Portal>
          ) : null}
        </Box>
        <Box
          sx={{ p: 1, my: 1, border: '1px solid' }}
          ref={vueElementRef(container)}
        />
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
  title: 'Components/Utils/Portal',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          "The Portal component lets you render its children into a DOM node that exists outside of the Portal's own DOM hierarchy.",
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const SimplePortal: Story = {
  name: 'Simple Portal',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
