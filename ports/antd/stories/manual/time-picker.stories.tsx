// @ts-nocheck
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import { h } from 'vue';
import { TimePicker } from '../../src';

dayjs.extend(customParseFormat);

const meta = {
  title: 'Manual/TimePicker',
};

export default meta;

const noon = () => dayjs('12:08:23', 'HH:mm:ss');

export const Basic = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'time-picker-basic-story' }, [
        h(TimePicker, {
          placeholder: 'Select time',
          defaultOpenValue: dayjs('00:00:00', 'HH:mm:ss'),
        }),
      ]),
  }),
};

export const SizeVariants = {
  render: () => ({
    setup: () => () =>
      h(
        'section',
        {
          'data-testid': 'time-picker-size-story',
          style: {
            display: 'flex',
            gap: '12px',
            flexWrap: 'wrap',
            alignItems: 'center',
          },
        },
        [
          h(TimePicker, { defaultValue: noon(), size: 'large' }),
          h(TimePicker, { defaultValue: noon() }),
          h(TimePicker, { defaultValue: noon(), size: 'small' }),
        ]
      ),
  }),
};

export const DisabledStates = {
  render: () => ({
    setup: () => () =>
      h(
        'section',
        {
          'data-testid': 'time-picker-disabled-story',
          style: { display: 'flex', flexDirection: 'column', gap: '12px' },
        },
        [
          h(TimePicker, {
            defaultValue: noon(),
            disabled: true,
            placeholder: 'Disabled',
          }),
        ]
      ),
  }),
};
