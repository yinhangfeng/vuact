// @ts-nocheck
import { createElement } from 'react';
import { h, ref } from 'vue';
import { Alert, Calendar } from '../../src';

const meta = {
  title: 'Manual/Calendar',
};

export default meta;

const wrapperStyle = {
  width: '320px',
  border: '1px solid #f0f0f0',
  borderRadius: '8px',
};

const getListData = (day) => {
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

export const Basic = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'calendar-manual-story' }, [
        h(
          'p',
          { 'data-testid': 'calendar-story-marker' },
          'Calendar manual coverage'
        ),
        h(Calendar, { fullscreen: false }),
      ]),
  }),
};

export const CardPanel = {
  render: () => ({
    setup: () => {
      const panelMode = ref('month');

      return () =>
        h('section', { 'data-testid': 'calendar-card-story' }, [
          h('p', 'Card calendar'),
          h(
            'p',
            { 'data-testid': 'calendar-panel-state' },
            `panel: ${panelMode.value}`
          ),
          h('div', { style: wrapperStyle }, [
            h(Calendar, {
              fullscreen: false,
              onPanelChange: (_value, mode) => {
                panelMode.value = mode;
              },
            }),
          ]),
        ]);
    },
  }),
};

export const SelectedDate = {
  render: () => ({
    setup: () => {
      const selectedDate = ref('2017-01-25');

      return () =>
        h('section', { 'data-testid': 'calendar-selected-story' }, [
          h(Alert, { title: `You selected date: ${selectedDate.value}` }),
          h(Calendar, {
            onSelect: (newValue) => {
              selectedDate.value =
                newValue?.format?.('YYYY-MM-DD') ?? selectedDate.value;
            },
          }),
        ]);
    },
  }),
};

export const EventBadges = {
  render: () => ({
    setup: () => {
      const cellRender = (current, info) => {
        if (info.type !== 'date') {
          return info.originNode;
        }

        const events = getListData(current.date());
        return createElement(
          'ul',
          { className: 'events', style: { paddingLeft: 0, listStyle: 'none' } },
          events.map((event) =>
            createElement(
              'li',
              { key: event },
              createElement(
                'span',
                { className: 'ant-badge-status-text' },
                event
              )
            )
          )
        );
      };

      return () =>
        h('section', { 'data-testid': 'calendar-events-story' }, [
          h('p', 'Backlog number: 1394'),
          h(Calendar, { cellRender }),
        ]);
    },
  }),
};
