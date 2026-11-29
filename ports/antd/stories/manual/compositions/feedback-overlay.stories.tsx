// @ts-nocheck
// 反馈与浮层组合：Modal + Drawer + Popover + Popconfirm + Tooltip + Alert + Result
// 覆盖 task 3.4 — 顶部 Alert 状态 + 多种浮层触发。
import { createElement } from 'react';
import { h, ref } from 'vue';
import {
  Alert,
  Button,
  Drawer,
  Modal,
  Popconfirm,
  Popover,
  Result,
  Tooltip,
} from '../../../src';

const meta = {
  title: 'Manual/Compositions/FeedbackOverlay',
};

export default meta;

export const Basic = {
  render: () => ({
    setup: () => {
      const modalOpen = ref(false);
      const drawerOpen = ref(false);
      const confirmed = ref(false);

      return () =>
        h('section', { 'data-testid': 'feedback-overlay-composition' }, [
          h(Alert, {
            type: 'info',
            message: '有 1 条新通知',
            showIcon: true,
            style: { marginBottom: 16 },
          }),
          h('div', { style: { display: 'flex', gap: 12, flexWrap: 'wrap' } }, [
            h(Tooltip, {
              title: '点击打开 Modal',
              children: h(Button, {
                type: 'primary',
                onClick: () => {
                  modalOpen.value = true;
                },
                children: 'Open Modal',
              }),
            }),
            h(Button, {
              onClick: () => {
                drawerOpen.value = true;
              },
              children: 'Open Drawer',
            }),
            h(Popover, {
              content: createElement('div', null, 'Popover 内容区'),
              title: 'Popover Title',
              trigger: 'click',
              children: h(Button, { children: 'Show Popover' }),
            }),
            h(Popconfirm, {
              title: '确认执行此操作?',
              okText: 'Yes',
              cancelText: 'No',
              onConfirm: () => {
                confirmed.value = true;
              },
              children: h(Button, {
                danger: true,
                children: 'Delete',
              }),
            }),
          ]),
          h(
            'p',
            { 'data-testid': 'feedback-overlay-state' },
            `confirmed: ${confirmed.value}`
          ),
          h(Modal, {
            open: modalOpen.value,
            title: 'Modal Title',
            onOk: () => {
              modalOpen.value = false;
            },
            onCancel: () => {
              modalOpen.value = false;
            },
            children: h(Result, {
              status: 'success',
              title: '操作已完成',
              subTitle: '该订单已成功提交。',
            }),
          }),
          h(Drawer, {
            open: drawerOpen.value,
            title: 'Drawer Title',
            onClose: () => {
              drawerOpen.value = false;
            },
            getContainer: false,
            children: h(Alert, {
              type: 'warning',
              message: 'Drawer 内 Alert',
              showIcon: true,
            }),
          }),
        ]);
    },
  }),
};
