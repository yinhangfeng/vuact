import type { Meta } from '@storybook/vue3-vite';

const meta: Meta = {
  title: 'Generated/Review/Tooltip',
};

export default meta;

export const NeedsReview = {
  render: () => ({
    setup() {
      return () => (
        <section style="padding: 24px; font-family: sans-serif;">
          <h2>Tooltip 需要人工审阅</h2>
          <p>
            Tooltip 使用 onClose 表达关闭意图，不是标准 open/onOpenChange
            受控回调。
          </p>
        </section>
      );
    },
  }),
};
