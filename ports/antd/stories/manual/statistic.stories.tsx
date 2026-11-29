// @ts-nocheck
import { createElement } from 'react';
import { h } from 'vue';
import { Statistic } from '../../src';

const meta = {
  title: 'Manual/Statistic',
};

export default meta;

const gridStyle = {
  display: 'grid',
  gap: '16px',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
};

const cardStyle = {
  border: '1px solid #f0f0f0',
  borderRadius: '8px',
  padding: '16px',
};

const prefix = (text) =>
  createElement('span', { style: { marginRight: 4 } }, text);

export const Basic = {
  render: () => ({
    setup: () => () =>
      h(
        'section',
        { 'data-testid': 'statistic-basic-story', style: gridStyle },
        [
          h('div', { style: cardStyle }, [
            h(Statistic, {
              title: 'Active Users',
              value: 112893,
            }),
          ]),
          h('div', { style: cardStyle }, [
            h(Statistic, {
              title: 'Account Balance (CNY)',
              value: 112893,
              precision: 2,
            }),
            h(
              'button',
              { style: { marginTop: '16px' }, type: 'button' },
              'Recharge'
            ),
          ]),
          h('div', { style: cardStyle }, [
            h(Statistic, {
              title: 'Active Users',
              value: 112893,
              loading: true,
            }),
          ]),
        ]
      ),
  }),
};

export const PrecisionValues = {
  render: () => ({
    setup: () => () =>
      h(
        'section',
        { 'data-testid': 'statistic-precision-story', style: gridStyle },
        [
          h('div', { style: cardStyle }, [
            h(Statistic, {
              title: 'Account Balance (CNY)',
              value: 112893,
              precision: 2,
            }),
          ]),
          h('div', { style: cardStyle }, [
            h(Statistic, {
              title: 'Conversion Rate',
              value: 93.5,
              precision: 2,
              suffix: '%',
            }),
          ]),
        ]
      ),
  }),
};

export const TrendCards = {
  render: () => ({
    setup: () => () =>
      h(
        'section',
        { 'data-testid': 'statistic-trend-story', style: gridStyle },
        [
          h('div', { style: { ...cardStyle, background: '#fff' } }, [
            h(Statistic, {
              title: 'Active',
              value: 11.28,
              precision: 2,
              styles: { content: { color: '#3f8600' } },
              prefix: prefix('up'),
              suffix: '%',
            }),
          ]),
          h('div', { style: { ...cardStyle, background: '#fff' } }, [
            h(Statistic, {
              title: 'Idle',
              value: 9.3,
              precision: 2,
              styles: { content: { color: '#cf1322' } },
              prefix: prefix('down'),
              suffix: '%',
            }),
          ]),
        ]
      ),
  }),
};
