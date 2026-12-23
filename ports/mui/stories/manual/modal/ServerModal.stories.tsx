// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Box, Modal, Typography } from '../../../src';
import { vueElementRef } from '../../support/mui-support';

const Demo = r2v(
  function ServerModal() {
    const rootRef = React.useRef<HTMLDivElement>(null);

    return (
      <Box
        sx={{
          height: 300,
          flexGrow: 1,
          minWidth: 300,
          transform: 'translateZ(0)',
        }}
        ref={vueElementRef(rootRef)}
      >
        <Modal
          disablePortal
          disableEnforceFocus
          disableAutoFocus
          open
          aria-labelledby="server-modal-title"
          aria-describedby="server-modal-description"
          sx={{
            display: 'flex',
            p: 1,
            alignItems: 'center',
            justifyContent: 'center',
          }}
          container={() => rootRef.current!}
        >
          <Box
            sx={(theme) => ({
              position: 'relative',
              width: 400,
              bgcolor: 'background.paper',
              border: '2px solid #000',
              boxShadow: theme.shadows[5],
              p: 4,
            })}
          >
            <Typography id="server-modal-title" variant="h6" component="h2">
              Server-side modal
            </Typography>
            <Typography id="server-modal-description" sx={{ pt: 2 }}>
              If you disable JavaScript, you will still see me.
            </Typography>
          </Box>
        </Modal>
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
  title: 'Components/Utils/Modal',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The modal component provides a solid foundation for creating dialogs, popovers, lightboxes, or whatever else.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const ServerModal: Story = {
  name: 'Server Modal',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
