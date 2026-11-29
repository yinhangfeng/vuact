// @ts-nocheck
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { TimePicker } from '../../src';

dayjs.extend(customParseFormat);

const meta: Meta = {
  title: 'Manual/TimePicker',
};

export default meta;

type Story = StoryObj;

const noon = () => dayjs('12:08:23', 'HH:mm:ss');

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="time-picker-basic-story">
        <TimePicker
          placeholder="Select time"
          defaultOpenValue={dayjs('00:00:00', 'HH:mm:ss')}
        />
      </section>
    ),
  }),
};

export const SizeVariants: Story = {
  render: () => ({
    setup: () => () => (
      <section
        data-testid="time-picker-size-story"
        style={{
          alignItems: 'center',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <TimePicker defaultValue={noon()} size="large" />
        <TimePicker defaultValue={noon()} />
        <TimePicker defaultValue={noon()} size="small" />
      </section>
    ),
  }),
};

export const DisabledStates: Story = {
  render: () => ({
    setup: () => () => (
      <section
        data-testid="time-picker-disabled-story"
        style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
      >
        <TimePicker defaultValue={noon()} disabled placeholder="Disabled" />
      </section>
    ),
  }),
};
