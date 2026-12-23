import type { Meta } from '@storybook/vue3-vite';

const meta: Meta = {
  title: 'Generated/Review/Modal',
};

export default meta;

export const NeedsReview = {
  render: () => ({
    setup() {
      return () => (
        <section style="padding: 24px; font-family: sans-serif;">
          <h2>Modal 需要人工审阅</h2>
          <p>
            Modal 使用 onCancel 表达关闭意图，不是标准 open/onOpenChange
            受控回调。
          </p>
        </section>
      );
    },
  }),
};
