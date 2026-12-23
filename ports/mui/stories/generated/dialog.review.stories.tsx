import type { Meta } from '@storybook/vue3-vite';

const meta: Meta = {
  title: 'Generated/Review/Dialog',
};

export default meta;

export const NeedsReview = {
  render: () => ({
    setup() {
      return () => (
        <section style="padding: 24px; font-family: sans-serif;">
          <h2>Dialog 需要人工审阅</h2>
          <p>
            Dialog 使用 onClose 表达关闭意图，不是标准 open/onOpenChange
            受控回调。
          </p>
        </section>
      );
    },
  }),
};
