// 反馈与浮层组合：Modal + Drawer + Popover + Popconfirm + Tooltip + Alert + Result
// 覆盖 task 3.4 — 顶部 Alert 状态 + 多种浮层触发。
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref } from 'vue';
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

const meta: Meta = {
  title: 'Manual/Compositions/FeedbackOverlay',
};

export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () => ({
    setup: () => {
      const modalOpen = ref(false);
      const drawerOpen = ref(false);
      const confirmed = ref(false);

      return () => (
        <section data-testid="feedback-overlay-composition">
          <Alert
            type="info"
            message="有 1 条新通知"
            showIcon
            style={{ marginBottom: 16 }}
          />
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <Tooltip title="点击打开 Modal">
              <Button
                type="primary"
                onClick={() => {
                  modalOpen.value = true;
                }}
              >
                Open Modal
              </Button>
            </Tooltip>
            <Button
              onClick={() => {
                drawerOpen.value = true;
              }}
            >
              Open Drawer
            </Button>
            <Popover
              content="Popover 内容区"
              title="Popover Title"
              trigger="click"
            >
              <Button>Show Popover</Button>
            </Popover>
            <Popconfirm
              title="确认执行此操作?"
              okText="Yes"
              cancelText="No"
              onConfirm={() => {
                confirmed.value = true;
              }}
            >
              <Button danger>Delete</Button>
            </Popconfirm>
          </div>
          <p data-testid="feedback-overlay-state">
            confirmed: {String(confirmed.value)}
          </p>
          <Modal
            open={modalOpen.value}
            title="Modal Title"
            onOk={() => {
              modalOpen.value = false;
            }}
            onUpdate:open={() => {
              modalOpen.value = false;
            }}
          >
            <Result
              status="success"
              title="操作已完成"
              subTitle="该订单已成功提交。"
            />
          </Modal>
          <Drawer
            open={drawerOpen.value}
            title="Drawer Title"
            onUpdate:open={() => {
              drawerOpen.value = false;
            }}
            getContainer={false}
          >
            <Alert type="warning" message="Drawer 内 Alert" showIcon />
          </Drawer>
        </section>
      );
    },
  }),
};
