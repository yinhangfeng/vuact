// @ts-nocheck -- 自动转写自 MUI v9.6.0 官方文档 demo，运行时由 Storybook 全量 smoke 验证。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import * as React from 'react';
import { r2v } from 'vuact';
import { Avatar, ButtonBase } from '../../../src';

const Demo = r2v(
  function UploadAvatars() {
    const [avatarSrc, setAvatarSrc] = React.useState<string | undefined>(
      undefined
    );

    const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file) {
        // Read the file as a data URL
        const reader = new FileReader();
        reader.onload = () => {
          setAvatarSrc(reader.result as string);
        };
        reader.readAsDataURL(file);
      }
    };

    return (
      <ButtonBase
        component="label"
        role={undefined}
        tabIndex={-1} // prevent label from tab focus
        aria-label="Avatar image"
        sx={{
          borderRadius: '40px',
          '&:has(:focus-visible)': {
            outline: '2px solid',
            outlineOffset: '2px',
          },
        }}
      >
        <Avatar alt="Upload new avatar" src={avatarSrc} />
        <input
          type="file"
          accept="image/*"
          style={{
            border: 0,
            clipPath: 'inset(50%)',
            height: '1px',
            margin: '-1px',
            overflow: 'hidden',
            padding: 0,
            position: 'absolute',
            whiteSpace: 'nowrap',
            width: '1px',
          }}
          onChange={handleAvatarChange}
        />
      </ButtonBase>
    );
  } as any,
  {
    slotsTransformConfig: {
      default: { transformVNode: true, unwrapSingle: true },
    },
  }
);

const meta = {
  title: 'Components/Data Display/Avatar',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Avatars are found throughout material design with uses in everything from tables to dialog menus.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const UploadAvatars: Story = {
  name: 'Upload Avatars',
  parameters: { layout: 'fullscreen' },
  render: () => ({ setup: () => () => <Demo /> }),
};
