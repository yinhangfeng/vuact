// @ts-nocheck
// 数据展示组合：Card + Statistic + Progress + Space + Tag
// 覆盖 task 3.2 — 卡片承载多组数据展示。
import { createElement, Fragment } from 'react';
import {
  Progress as ReactProgress,
  Space as ReactSpace,
  Statistic as ReactStatistic,
  Tag as ReactTag,
} from 'antd';
import { h } from 'vue';
import { Card } from '../../../src';

const meta = {
  title: 'Manual/Compositions/DashboardCard',
};

export default meta;

export const Basic = {
  render: () => ({
    setup: () => () =>
      h('section', { 'data-testid': 'dashboard-card-composition' }, [
        h(Card, {
          title: '销售概览',
          extra: createElement(ReactTag, { color: 'success' }, '健康'),
          style: { width: 360 },
          children: createElement(
            ReactSpace,
            {
              direction: 'vertical',
              size: 'large',
              style: { width: '100%' },
            },
            createElement(ReactStatistic, {
              key: 'amount',
              title: '成交额',
              value: 128000,
              prefix: '¥',
              precision: 2,
            }),
            createElement(ReactStatistic, {
              key: 'count',
              title: '订单数',
              value: 932,
            }),
            createElement(ReactProgress, {
              key: 'progress-active',
              percent: 76,
              status: 'active',
            }),
            createElement(ReactProgress, {
              key: 'progress-success',
              percent: 100,
              status: 'success',
              showInfo: true,
            })
          ),
        }),
      ]),
  }),
};
