import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
import { Alert, Calendar } from '../../src';

const meta: Meta = {
  title: 'Manual/Calendar',
};

export default meta;

type Story = StoryObj;

const wrapperStyle = {
  width: '320px',
  border: '1px solid #f0f0f0',
  borderRadius: '8px',
};

const getListData = (day: number) => {
  if (day === 8) {
    return ['This is warning event.', 'This is usual event.'];
  }
  if (day === 10) {
    return [
      'This is warning event.',
      'This is usual event.',
      'This is error event.',
    ];
  }
  if (day === 15) {
    return ['This is warning event', 'This is very long usual event......'];
  }
  return [];
};

export const Basic: Story = {
  render: () => ({
    setup: () => () => (
      <section data-testid="calendar-manual-story">
        <p data-testid="calendar-story-marker">Calendar manual coverage</p>
        <Calendar fullscreen={false} />
      </section>
    ),
  }),
};

export const CardPanel: Story = {
  render: () => ({
    setup: () => {
      const panelMode = ref('month');

      return () => (
        <section data-testid="calendar-card-story">
          <p>Card calendar</p>
          <p data-testid="calendar-panel-state">panel: {panelMode.value}</p>
          <div style={wrapperStyle}>
            <Calendar
              fullscreen={false}
              onPanelChange={(_value: unknown, mode: string) => {
                panelMode.value = mode;
              }}
            />
          </div>
        </section>
      );
    },
  }),
};

export const SelectedDate: Story = {
  render: () => ({
    setup: () => {
      const selectedDate = ref('2017-01-25');

      return () => (
        <section data-testid="calendar-selected-story">
          <Alert title={`You selected date: ${selectedDate.value}`} />
          <Calendar
            onSelect={(newValue: { format?: (format: string) => string }) => {
              selectedDate.value =
                newValue?.format?.('YYYY-MM-DD') ?? selectedDate.value;
            }}
          />
        </section>
      );
    },
  }),
};

export const EventBadges: Story = {
  render: () => ({
    setup: () => {
      const cellRender = (
        current: { date: () => number },
        info: { type: string; originNode: unknown }
      ): any => {
        if (info.type !== 'date') {
          return info.originNode;
        }

        const events = getListData(current.date());
        return (
          <ul class="events" style={{ paddingLeft: 0, listStyle: 'none' }}>
            {events.map((event) => (
              <li key={event}>
                <span class="ant-badge-status-text">{event}</span>
              </li>
            ))}
          </ul>
        );
      };

      return () => (
        <section data-testid="calendar-events-story">
          <p>Backlog number: 1394</p>
          <Calendar cellRender={cellRender} />
        </section>
      );
    },
  }),
};
